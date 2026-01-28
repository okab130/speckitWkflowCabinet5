#!/bin/bash

###############################################################################
# Database Backup Script
# 
# Purpose: Create a PostgreSQL database backup with compression
# Usage: ./backup-db.sh [backup_name]
# 
# Features:
# - Automated daily backup via cron
# - Timestamp-based backup naming
# - Compression with gzip
# - Error handling and logging
# - Optional backup name parameter
###############################################################################

set -euo pipefail

# Configuration
BACKUP_DIR="${BACKUP_DIR:-$(pwd)/backups}"
DB_HOST="${DATABASE_HOST:-localhost}"
DB_PORT="${DATABASE_PORT:-5432}"
DB_USER="${DATABASE_USER:-postgres}"
DB_NAME="${DATABASE_NAME:-postgres}"
DB_SCHEMA="${DATABASE_SCHEMA:-public}"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Generate timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_NAME="${1:-backup_${TIMESTAMP}}"
BACKUP_FILE="${BACKUP_DIR}/${BACKUP_NAME}.sql.gz"
LOG_FILE="${BACKUP_DIR}/backup_${TIMESTAMP}.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

###############################################################################
# Functions
###############################################################################

log() {
    local level=$1
    shift
    local message="$@"
    local datetime=$(date "+%Y-%m-%d %H:%M:%S")
    echo "[${datetime}] [${level}] ${message}" | tee -a "$LOG_FILE"
}

log_info() {
    echo -e "${GREEN}[INFO]${NC} $@" | tee -a "$LOG_FILE"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $@" | tee -a "$LOG_FILE"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $@" | tee -a "$LOG_FILE" >&2
}

###############################################################################
# Main Script
###############################################################################

log_info "Starting database backup"
log "INFO" "Database: $DB_NAME"
log "INFO" "Host: $DB_HOST:$DB_PORT"
log "INFO" "Backup file: $BACKUP_FILE"

# Verify database connection
log "INFO" "Verifying database connection..."
if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
    log_error "Cannot connect to database at $DB_HOST:$DB_PORT"
    exit 1
fi

log_info "Database connection verified"

# Create backup
log "INFO" "Creating backup..."
start_time=$(date +%s)

if PGPASSWORD="${DATABASE_PASSWORD:-}" pg_dump \
    -h "$DB_HOST" \
    -p "$DB_PORT" \
    -U "$DB_USER" \
    -d "$DB_NAME" \
    -n "$DB_SCHEMA" \
    --no-privileges \
    --no-owner \
    2>> "$LOG_FILE" | gzip > "$BACKUP_FILE"; then
    
    end_time=$(date +%s)
    duration=$((end_time - start_time))
    
    # Get file size
    file_size=$(du -h "$BACKUP_FILE" | cut -f1)
    
    log_info "Backup completed successfully"
    log "INFO" "File size: $file_size"
    log "INFO" "Duration: ${duration}s"
else
    log_error "Backup failed"
    exit 1
fi

# Verify backup file
log "INFO" "Verifying backup file..."
if ! gunzip -t "$BACKUP_FILE" 2>> "$LOG_FILE"; then
    log_error "Backup file verification failed"
    rm -f "$BACKUP_FILE"
    exit 1
fi

log_info "Backup file verified"

# Clean up old backups (keep last 30 days)
log "INFO" "Cleaning up old backups..."
find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +30 -delete

log_info "Database backup completed successfully"
log "INFO" "Backup file: $BACKUP_FILE"

# Optional: Upload to S3
if command -v aws &> /dev/null && [ -n "${S3_BACKUP_BUCKET:-}" ]; then
    log "INFO" "Uploading to S3..."
    if aws s3 cp "$BACKUP_FILE" "s3://${S3_BACKUP_BUCKET}/$(basename $BACKUP_FILE)" >> "$LOG_FILE" 2>&1; then
        log_info "Backup uploaded to S3"
    else
        log_warn "Failed to upload backup to S3"
    fi
fi

exit 0
