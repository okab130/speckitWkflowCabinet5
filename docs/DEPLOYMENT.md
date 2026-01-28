# Deployment Guide

## Production Deployment Checklist

Complete this checklist before deploying to production.

---

## Pre-Deployment

### 1. Security Configuration

#### ✅ HTTPS/SSL
- [ ] Obtain SSL certificate (Let's Encrypt or paid)
- [ ] Configure nginx/load balancer for HTTPS
- [ ] Set `NODE_ENV=production`
- [ ] Enable HSTS headers
  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  ```
- [ ] Disable HTTP fallback

#### ✅ Environment Variables
- [ ] Copy `.env.example` to `.env`
- [ ] Update all secrets and API keys
- [ ] Set strong `JWT_SECRET` (min 32 characters)
- [ ] Never commit `.env` file
- [ ] Use environment management service for secrets

```bash
# Example strong JWT_SECRET generation
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### ✅ Helmet Security Headers
- [ ] Verify Helmet middleware is enabled
- [ ] Configure CSP (Content Security Policy)
- [ ] Enable X-Frame-Options
- [ ] Enable X-Content-Type-Options

#### ✅ CORS Configuration
```env
CORS_ORIGIN=https://yourdomain.com
# NOT: http://localhost:3000 or *
```

### 2. Database Configuration

#### ✅ PostgreSQL Setup
- [ ] Use managed database service (RDS, Cloud SQL, etc.)
- [ ] Enable automated backups (daily, 30-day retention)
- [ ] Configure read replicas for scaling
- [ ] Enable SSL for database connections
- [ ] Create separate database user (least privilege)

```env
DATABASE_HOST=prod-db.example.com
DATABASE_PORT=5432
DATABASE_USER=app_user
DATABASE_PASSWORD=<strong-password>
DATABASE_NAME=approval_workflow
DATABASE_SCHEMA=public
DB_POOL_SIZE=20
```

#### ✅ Connection Pooling
- [ ] Set `DB_POOL_SIZE=20`
- [ ] Set `idleTimeoutMillis=30000`
- [ ] Set `statement_timeout='30000'`
- [ ] Monitor connection pool metrics

#### ✅ Data Backup
- [ ] Test backup/restore process
- [ ] Automate daily backups
- [ ] Store backups in separate region
- [ ] Document recovery procedures

```bash
# Automated daily backup (cron job)
0 2 * * * /home/app/scripts/backup-db.sh >> /var/log/db-backup.log 2>&1
```

### 3. Application Configuration

#### ✅ File Upload Settings
```env
UPLOAD_DIR=/var/uploads
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_EXTENSIONS=pdf,doc,docx,xlsx,txt,png,jpg
```

- [ ] Use separate storage service (S3, Cloud Storage)
- [ ] Enable virus scanning for uploads
- [ ] Implement file type validation
- [ ] Set up backup for uploaded files

#### ✅ Logging & Monitoring
- [ ] Configure Winston logger
- [ ] Set `LOG_LEVEL=info` (not debug in production)
- [ ] Send logs to centralized service (ELK, DataDog, etc.)
- [ ] Set up log rotation and retention

```env
LOG_LEVEL=info
SENTRY_DSN=https://...@sentry.io/...
```

#### ✅ Performance Settings
- [ ] Configure database query logging threshold
- [ ] Set `maxQueryExecutionTime=3000`
- [ ] Enable query caching (Redis if possible)
- [ ] Configure request timeout (30s)

### 4. Email Configuration

#### ✅ SMTP Setup
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=<api-key>
SMTP_FROM=noreply@yourdomain.com
```

- [ ] Configure email service (SendGrid, AWS SES, etc.)
- [ ] Test email delivery
- [ ] Set up email templates
- [ ] Configure approval notification emails
- [ ] Test password reset emails

### 5. Session & Authentication

#### ✅ JWT Configuration
```env
JWT_SECRET=<64-character-random-string>
JWT_EXPIRY=24h
REFRESH_TOKEN_EXPIRY=7d
```

- [ ] Set secure JWT secret (min 64 characters)
- [ ] Use HTTPS for all auth endpoints
- [ ] Enable secure cookie flags
- [ ] Set appropriate token expiry

```javascript
// Cookie options (HTTPS only in production)
{
  secure: process.env.NODE_ENV === 'production',
  httpOnly: true,
  sameSite: 'strict'
}
```

#### ✅ Session Timeout
```env
SESSION_TIMEOUT=15m
IDLE_TIMEOUT=30m
```

- [ ] Implement session timeout (15-30 minutes)
- [ ] Clear cookies on logout
- [ ] Refresh token before expiry

### 6. Infrastructure Setup

#### ✅ Load Balancing
- [ ] Configure load balancer (nginx, HAProxy, AWS ALB)
- [ ] Enable health checks (`GET /health`)
- [ ] Configure SSL/TLS termination
- [ ] Set up sticky sessions for WebSocket (if needed)

#### ✅ Reverse Proxy Configuration
```nginx
# Example nginx configuration
upstream backend {
  server app1:3001 max_fails=3 fail_timeout=30s;
  server app2:3001 max_fails=3 fail_timeout=30s;
  keepalive 32;
}

server {
  listen 443 ssl http2;
  server_name api.yourdomain.com;
  
  ssl_certificate /etc/ssl/certs/cert.pem;
  ssl_certificate_key /etc/ssl/private/key.pem;
  
  proxy_pass http://backend;
  proxy_http_version 1.1;
  proxy_set_header Connection "";
}
```

#### ✅ Container Configuration
- [ ] Create production Dockerfile
- [ ] Use multi-stage build
- [ ] Run as non-root user
- [ ] Set resource limits

```dockerfile
FROM node:18-alpine
RUN apk add --no-cache dumb-init
USER node
COPY --chown=node . .
RUN npm ci --only=production
ENV NODE_ENV=production
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/server.js"]
```

#### ✅ Docker Compose / Kubernetes
- [ ] Configure orchestration platform
- [ ] Set up resource limits
- [ ] Configure logging drivers
- [ ] Set up health checks

### 7. Monitoring & Alerting

#### ✅ Application Monitoring
- [ ] Set up APM (New Relic, DataDog, etc.)
- [ ] Configure uptime monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Configure log aggregation

#### ✅ Metrics to Monitor
- [ ] Response times (p50, p95, p99)
- [ ] Error rates
- [ ] Database connection pool usage
- [ ] Memory usage
- [ ] CPU usage
- [ ] Disk I/O

#### ✅ Alerting Rules
- [ ] HTTP 5xx error rate > 1%
- [ ] Response time > 3s (p95)
- [ ] Database pool exhausted
- [ ] Memory usage > 80%
- [ ] Disk space < 10%

#### ✅ Example Alert Configuration
```yaml
alerts:
  - name: HighErrorRate
    condition: error_rate > 0.01
    severity: critical
    
  - name: SlowResponse
    condition: response_time_p95 > 3000
    severity: warning
    
  - name: DatabasePoolExhausted
    condition: db_connections_used == db_pool_size
    severity: critical
```

### 8. Backup & Disaster Recovery

#### ✅ Backup Strategy
- [ ] Daily database backups
- [ ] Weekly full backups
- [ ] 30-day retention policy
- [ ] Test restore process monthly
- [ ] Document RTO/RPO

```bash
# Backup script example
#!/bin/bash
BACKUP_DIR="/backups/db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
pg_dump -U $DB_USER -d $DB_NAME | gzip > $BACKUP_DIR/backup_$TIMESTAMP.sql.gz

# Upload to S3
aws s3 cp $BACKUP_DIR/backup_$TIMESTAMP.sql.gz s3://backup-bucket/
```

#### ✅ Disaster Recovery Plan
- [ ] Document RTO (Recovery Time Objective): 1 hour
- [ ] Document RPO (Recovery Point Objective): 24 hours
- [ ] Maintain runbook for recovery
- [ ] Test disaster recovery quarterly

### 9. Frontend Deployment

#### ✅ Build Optimization
```bash
npm run build
```

- [ ] Enable minification
- [ ] Enable tree-shaking
- [ ] Configure source maps (without source code)
- [ ] Compress assets (gzip, brotli)

#### ✅ CDN Configuration
- [ ] Use CDN for static assets
- [ ] Set cache headers
- [ ] Configure cache invalidation strategy
- [ ] Set `Cache-Control: max-age=31536000` for versioned assets

#### ✅ Error Tracking
```env
REACT_APP_ERROR_TRACKING_URL=https://error-tracking.example.com
REACT_APP_ENVIRONMENT=production
```

- [ ] Configure error tracking service
- [ ] Enable source map uploads
- [ ] Test error reporting

### 10. Testing Before Deployment

#### ✅ Smoke Tests
```bash
# Health check
curl https://api.yourdomain.com/health

# Auth flow
curl -X POST https://api.yourdomain.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

- [ ] Verify API endpoints
- [ ] Verify authentication
- [ ] Verify database connectivity
- [ ] Verify file upload

#### ✅ Performance Tests
- [ ] Load test with 100+ concurrent users
- [ ] Database query performance
- [ ] Response time benchmarks
- [ ] Memory leak detection

#### ✅ Security Tests
- [ ] HTTPS enforcement
- [ ] CORS validation
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF token validation
- [ ] JWT validation
- [ ] Permission checks

---

## Deployment Steps

### 1. Production Build

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

### 2. Database Migration

```bash
cd backend
npm run migration:run
```

### 3. Start Application

```bash
# Using Docker
docker-compose -f docker-compose.prod.yml up -d

# Or manually
cd backend && npm start
cd frontend && npm run preview
```

### 4. Verify Deployment

```bash
# Health check
curl https://api.yourdomain.com/health

# Frontend
curl https://yourdomain.com

# Check logs
docker logs -f approval-workflow-backend
```

---

## Post-Deployment

### 1. Monitoring
- [ ] Check application logs
- [ ] Monitor error rates
- [ ] Monitor response times
- [ ] Monitor resource usage

### 2. Notification
- [ ] Notify stakeholders
- [ ] Update status page
- [ ] Send deployment notification

### 3. Documentation
- [ ] Document deployment
- [ ] Update runbooks
- [ ] Record any issues

---

## Rollback Procedure

If deployment fails:

```bash
# Check current version
git log --oneline -5

# Rollback database (if needed)
npm run migration:revert

# Rollback code
git revert <commit-hash>
npm run build
docker-compose restart
```

---

## Maintenance

### Regular Tasks

- **Weekly**: Review logs and metrics
- **Monthly**: Test backup/restore
- **Quarterly**: Security scanning
- **Annually**: Performance audit

### Emergency Contacts

- **On-call**: [on-call@example.com](mailto:on-call@example.com)
- **Database Team**: [db-team@example.com](mailto:db-team@example.com)
- **Security Team**: [security@example.com](mailto:security@example.com)

---

## Environment Checklist

### Production Environment Variables

```env
# Server
NODE_ENV=production
PORT=3001

# Database
DATABASE_HOST=prod-db.example.com
DATABASE_PORT=5432
DATABASE_USER=app_user
DATABASE_PASSWORD=<strong-password>
DATABASE_NAME=approval_workflow
DATABASE_SCHEMA=public
DB_POOL_SIZE=20

# Authentication
JWT_SECRET=<64-character-random>
JWT_EXPIRY=24h

# HTTPS
HTTPS_CERT=/etc/ssl/certs/cert.pem
HTTPS_KEY=/etc/ssl/private/key.pem

# CORS
CORS_ORIGIN=https://yourdomain.com

# File Upload
UPLOAD_DIR=/var/uploads
MAX_FILE_SIZE=10485760

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=<api-key>

# Logging
LOG_LEVEL=info
SENTRY_DSN=https://...@sentry.io/...

# Session
SESSION_TIMEOUT=15m

# Monitoring
ENABLE_APM=true
```

---

## Support

For deployment assistance:
- Check deployment logs: `docker logs approval-workflow-backend`
- Review error tracking: [Sentry Dashboard](https://sentry.io)
- Contact DevOps team: [devops@example.com](mailto:devops@example.com)

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
