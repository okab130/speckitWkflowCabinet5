# API Documentation

## Overview

The Approval Workflow Cabinet Backend provides a RESTful API for managing approval workflows, documents, permissions, and user management. All endpoints require authentication via JWT token.

---

## Authentication

### Bearer Token
All API requests (except `/auth/login`) require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt-token>
```

### Login Endpoint
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "approver",
    "name": "User Name"
  }
}
```

---

## Error Codes

### HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Successful request |
| 201 | Created | Resource created successfully |
| 204 | No Content | Successful request with no content |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Insufficient permissions for this resource |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists or state conflict |
| 422 | Unprocessable Entity | Validation error in request data |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

### Error Response Format

```json
{
  "status": "error",
  "message": "Error message description",
  "code": "ERROR_CODE",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Endpoints Summary

### Authentication (`/auth`)
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token

### Applications (`/applications`)
- `GET /applications` - List applications (paginated)
- `POST /applications` - Create new application
- `GET /applications/:id` - Get application details
- `PUT /applications/:id` - Update application
- `DELETE /applications/:id` - Delete application
- `POST /applications/:id/submit` - Submit application for approval
- `POST /applications/:id/actions` - Execute action (approve, reject, etc.)

### Files (`/files`)
- `GET /files` - List files (paginated, searchable)
- `POST /files/upload` - Upload file
- `GET /files/:id` - Get file details
- `GET /files/:id/download` - Download file
- `PUT /files/:id` - Update file metadata
- `DELETE /files/:id` - Delete file
- `GET /files/:id/versions` - Get file version history

### Folders (`/folders`)
- `GET /folders` - List folders (hierarchical tree view)
- `POST /folders` - Create folder
- `GET /folders/:id` - Get folder details
- `PUT /folders/:id` - Update folder
- `DELETE /folders/:id` - Delete folder
- `GET /folders/:id/tree` - Get folder tree structure

### Permissions (`/permissions`)
- `GET /permissions` - List permissions
- `POST /permissions` - Create permission assignment
- `GET /permissions/:id` - Get permission details
- `PUT /permissions/:id` - Update permission
- `DELETE /permissions/:id` - Delete permission
- `GET /users/:userId/permissions` - Get user permissions
- `GET /resources/:resourceId/permissions` - Get resource permissions

### Contacts (`/contacts`)
- `GET /contacts` - List contacts
- `POST /contacts` - Create contact
- `GET /contacts/:id` - Get contact details
- `PUT /contacts/:id` - Update contact
- `DELETE /contacts/:id` - Delete contact

### Users (`/users`)
- `GET /users` - List users
- `POST /users` - Create user
- `GET /users/:id` - Get user details
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `PUT /users/:id/password` - Change password

### Reports (`/reports`)
- `GET /reports/workflow-stats` - Workflow statistics
- `GET /reports/approval-trends` - Approval trends
- `GET /reports/user-activity` - User activity report

### Monitoring (`/health`)
- `GET /health` - Health check
- `GET /performance` - Performance metrics

---

## Rate Limiting

API endpoints are rate limited to prevent abuse:

- **Default**: 100 requests per 15 minutes per IP
- **File Upload**: 10 requests per hour per user
- **Search**: 30 requests per minute

Rate limit information is included in response headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705326600
```

---

## Pagination

Paginated endpoints support the following query parameters:

```
GET /applications?page=1&limit=20
```

**Parameters:**
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, options: 20 (default), 50, 100

**Response:**
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## Search & Filtering

Searchable endpoints support filtering and text search:

```
GET /files?search=document&sortBy=createdAt&sortOrder=DESC
```

**Parameters:**
- `search` (optional): Text search
- `sortBy` (optional): Sort field
- `sortOrder` (optional): ASC or DESC

---

## Response Time

- Normal requests: <500ms
- Search queries: <3s (logged if exceeding threshold)
- File uploads: Depends on file size

---

## Versioning

The API uses no URL versioning. Breaking changes will be announced in advance with a deprecation period.

---

## Webhooks (Future)

Webhook support will be added in a future release for real-time event notifications.

---

## SDK/Libraries

Official SDKs available for:
- JavaScript/TypeScript (npm)
- Python (pip)
- Java (maven)

---

## Examples

### Login and Get Applications
```bash
# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Use token to get applications
curl -X GET http://localhost:3001/applications?page=1&limit=20 \
  -H "Authorization: Bearer <token>"
```

### Upload and Search Files
```bash
# Upload file
curl -X POST http://localhost:3001/files/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf"

# Search files
curl -X GET "http://localhost:3001/files?search=document&limit=50" \
  -H "Authorization: Bearer <token>"
```

---

## Support

For API issues or questions:
- Email: support@example.com
- Documentation: https://docs.example.com
- Status Page: https://status.example.com

---

**API Version**: 1.0.0
**Last Updated**: 2024-01-15
