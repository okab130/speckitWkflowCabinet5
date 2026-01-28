#!/bin/bash

###############################################################################
# Database Restore Script
# 
# Purpose: Restore a PostgreSQL database from backup
# Usage: ./restore-db.sh <backup_file> [database_name]
# 
# Features:
# - Automated database restoration
# - Supports compressed backups (.sql.gz)
# - Verification after restore
# - Error handling and logging
# - Safety prompts before destructive operations
###############################################################################

set -euo pipefail

# Check arguments
if [ $# -lt 1 ]; then
    echo "Usage: $0 <backup_file> [database_name]"
    echo ""
    echo "Examples:"
    echo "  $0 backups/backup_20240115_120000.sql.gz"
    echo "  $0 backups/backup_20240115_120000.sql.gz my_database"
    exit 1
fi

# Configuration
BACKUP_FILE="$1"
DB_HOST="${DATABASE_HOST:-localhost}"
DB_PORT="${DATABASE_PORT:-5432}"
DB_USER="${DATABASE_USER:-postgres}"
DB_NAME="${2:-${DATABASE_NAME:-postgres}}"
DB_SCHEMA="${DATABASE_SCHEMA:-public}"
RESTORE_LOG="${DB_NAME}_restore_$(date +%Y%m%d_%H%M%S).log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

###############################################################################
# Functions
###############################################################################

log_info() {
    echo -e "${GREEN}[INFO]${NC} $@" | tee -a "$RESTORE_LOG"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $@" | tee -a "$RESTORE_LOG"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $@" | tee -a "$RESTORE_LOG" >&2
}

log_step() {
    echo -e "${BLUE}[STEP]${NC} $@" | tee -a "$RESTORE_LOG"
}

confirm() {
    local prompt="$1"
    local response
    
    while true; do
        echo -e "${YELLOW}${prompt} (yes/no): ${NC}" >&2
        read -r response
        case "$response" in
            [yY][eE][sS]|[yY])
                return 0
                ;;
            [nN][oO]|[nN])
                return 1
                ;;
            *)
                echo "Please answer yes or no." >&2
                ;;
        esac
    done
}

###############################################################################
# Validation
###############################################################################

log_info "Database Restore Script"
log_info "================================"

# Check if backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    log_error "Backup file not found: $BACKUP_FILE"
    exit 1
fi

log_step "Validating backup file"
log_info "Backup file: $BACKUP_FILE"
log_info "File size: $(du -h "$BACKUP_FILE" | cut -f1)"

# Verify backup file is valid
if [[ "$BACKUP_FILE" == *.gz ]]; then
    if ! gunzip -t "$BACKUP_FILE" 2>> "$RESTORE_LOG"; then
        log_error "Backup file is corrupted or invalid"
        exit 1
    fi
    log_info "Backup file verified (compressed)"
else
    if ! file "$BACKUP_FILE" | grep -q "SQL"; then
        log_warn "File type check inconclusive, proceeding anyway"
    fi
    log_info "Backup file appears valid"
fi

# Verify database connection
log_step "Verifying database connection"
log_info "Connecting to $DB_HOST:$DB_PORT as $DB_USER"

if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
    log_error "Cannot connect to database at $DB_HOST:$DB_PORT"
    exit 1
fi

log_info "Database connection verified"

# Check if database exists
log_step "Checking database: $DB_NAME"

if PGPASSWORD="${DATABASE_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt 2>/dev/null | cut -d '|' -f1 | grep -w "$DB_NAME" > /dev/null; then
    log_warn "Database '$DB_NAME' already exists"
    
    if ! confirm "Do you want to DROP the existing database and restore from backup?"; then
        log_info "Restore cancelled by user"
        exit 0
    fi
    
    log_step "Dropping existing database: $DB_NAME"
    if PGPASSWORD="${DATABASE_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -c "DROP DATABASE IF EXISTS \"${DB_NAME}\";" 2>> "$RESTORE_LOG"; then
        log_info "Database dropped successfully"
    else
        log_error "Failed to drop database"
        exit 1
    fi
fi

###############################################################################
# Restoration
###############################################################################

log_step "Creating empty database: $DB_NAME"

if PGPASSWORD="${DATABASE_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -c "CREATE DATABASE \"${DB_NAME}\";" 2>> "$RESTORE_LOG"; then
    log_info "Database created successfully"
else
    log_error "Failed to create database"
    exit 1
fi

log_step "Restoring data from backup"
log_info "This may take a few minutes..."

start_time=$(date +%s)

if [[ "$BACKUP_FILE" == *.gz ]]; then
    # Restore from compressed backup
    if gunzip -c "$BACKUP_FILE" | PGPASSWORD="${DATABASE_PASSWORD:-}" psql \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_NAME" \
        2>> "$RESTORE_LOG"; then
        
        log_info "Restore completed successfully"
    else
        log_error "Restore failed"
        exit 1
    fi
else
    # Restore from uncompressed backup
    if PGPASSWORD="${DATABASE_PASSWORD:-}" psql \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_NAME" \
        -f "$BACKUP_FILE" \
        2>> "$RESTORE_LOG"; then
        
        log_info "Restore completed successfully"
    else
        log_error "Restore failed"
        exit 1
    fi
fi

end_time=$(date +%s)
duration=$((end_time - start_time))

log_info "Duration: ${duration}s"

###############################################################################
# Verification
###############################################################################

log_step "Verifying restored database"

# Check schema exists
if PGPASSWORD="${DATABASE_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "\dn $DB_SCHEMA" 2>> "$RESTORE_LOG" | grep -q "$DB_SCHEMA"; then
    log_info "Schema verified: $DB_SCHEMA"
else
    log_warn "Could not verify schema: $DB_SCHEMA"
fi

# Get table count
table_count=$(PGPASSWORD="${DATABASE_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$DB_SCHEMA';" 2>/dev/null | grep -oE '^[[:space:]]*[0-9]+' | tr -d ' ')

if [ -n "$table_count" ] && [ "$table_count" -gt 0 ]; then
    log_info "Database verification successful"
    log_info "Tables found: $table_count"
else
    log_warn "Could not verify tables in database"
fi

###############################################################################
# Summary
###############################################################################

log_step "Restore Summary"
log_info "Database: $DB_NAME"
log_info "Host: $DB_HOST:$DB_PORT"
log_info "Backup file: $BACKUP_FILE"
log_info "Restore time: ${duration}s"
log_info "Log file: $RESTORE_LOG"

log_info "Database restore completed successfully!"

exit 0
