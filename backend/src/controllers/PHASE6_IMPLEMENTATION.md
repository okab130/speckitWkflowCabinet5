# Phase 6 Backend Controllers - Implementation Guide

## Overview
This document describes the backend controllers and routes created for Phase 6 (User Information Change Requests) of the approval workflow cabinet system.

## Files Created

### 1. `backend/src/controllers/PartnerChangeController.ts`
Handles partner-initiated change requests.

**Endpoints:**
- `POST /api/changes/partner/change-request` - Submit partner change request
- `GET /api/changes/pending-changes` - Get pending partner changes (Admin only)
- `GET /api/changes/partner/:partnerId/changes` - Get change history for partner

**Key Methods:**
```typescript
submitChangeRequest()      // Submit new change request
getPendingChanges()        // Query pending requests with pagination
getChangeHistory()         // Get complete change history for a partner
```

**Change Types Supported:**
- `CONTACT_UPDATE` - Update partner contact information
- `PAYMENT_METHOD_CHANGE` - Change payment method
- `SERVICE_TIER_CHANGE` - Upgrade/downgrade service tier
- `COMPANY_INFO_UPDATE` - Update company information
- `ADDRESS_CHANGE` - Update company address

**Validation:**
- partnerId: UUID, required
- changeType: enum, required
- changeData: object, required

**Authentication:** JWT token required

---

### 2. `backend/src/controllers/EndUserChangeController.ts`
Handles end-user-initiated change requests.

**Endpoints:**
- `POST /api/changes/enduser/change-request` - Submit end user change request
- `GET /api/changes/enduser/pending-changes` - Get pending end user changes (Admin only)
- `GET /api/changes/enduser/:endUserId/changes` - Get change history for end user

**Key Methods:**
```typescript
submitChangeRequest()      // Submit new change request
getPendingChanges()        // Query pending requests with pagination
getChangeHistory()         // Get complete change history for an end user
```

**Change Types Supported:**
- `PROFILE_UPDATE` - Update user profile information
- `CONTACT_CHANGE` - Change contact details
- `ADDRESS_CHANGE` - Update address
- `NOTIFICATION_PREFERENCES` - Update notification settings
- `ACCOUNT_SETTINGS` - Update general account settings
- `DATA_EXPORT_REQUEST` - Request personal data export

**Validation:**
- endUserId: UUID, required
- changeType: enum, required
- changeData: object, required

**Authentication:** JWT token required

---

### 3. `backend/src/controllers/ChangeApprovalController.ts`
Handles approval/rejection and management of both partner and end-user changes.

**Endpoints:**
- `POST /api/changes/:id/approve` - Approve a change request
- `POST /api/changes/:id/reject` - Reject a change request with reason
- `GET /api/changes/:id` - Get details of a specific change request
- `POST /api/changes/:id/cancel` - Cancel a pending change request

**Key Methods:**
```typescript
approveChange()            // Approve a change request
rejectChange()            // Reject a change request with reason
getChangeDetails()        // Fetch details of a change request
cancelChange()            // Cancel pending change request
```

**Approval Workflow:**
1. Change request submitted (status: PENDING)
2. Admin reviews request via GET /changes/:id
3. Admin approves: `POST /changes/:id/approve` → status changes to APPROVED
4. OR Admin rejects: `POST /changes/:id/reject` → status changes to REJECTED

**Rejection Validation:**
- rejectionReason: 10-500 characters, required

**Status Tracking:**
- `processedAt`: Timestamp when approved/rejected
- `processedBy`: User ID of approver/rejector
- `rejectionReason`: Reason for rejection (if applicable)

**Authentication:** JWT token required (Admin only for approve/reject)

---

### 4. `backend/src/routes/changeRoutes.ts`
Express router that maps all change-related endpoints with proper middleware.

**Route Groups:**

#### Partner Change Routes
```
POST   /partner/change-request           → submitChangeRequest
GET    /pending-changes                  → getPendingChanges (Admin)
GET    /partner/:partnerId/changes       → getChangeHistory
```

#### End User Change Routes
```
POST   /enduser/change-request           → submitChangeRequest
GET    /enduser/pending-changes          → getPendingChanges (Admin)
GET    /enduser/:endUserId/changes       → getChangeHistory
```

#### Change Approval Routes
```
POST   /:id/approve                      → approveChange (Admin)
POST   /:id/reject                       → rejectChange (Admin)
GET    /:id                              → getChangeDetails
POST   /:id/cancel                       → cancelChange
```

**Middleware Pipeline:**
1. `authenticate` - Verify JWT token (all routes)
2. `requireAdmin` - Verify admin role (approval/pending routes)
3. `validate()` - Validate request body against rules
4. Controller method

**Usage in Main App:**
```typescript
// In backend/src/app.ts or backend/src/index.ts
import changeRoutes from './routes/changeRoutes';

app.use('/api/changes', changeRoutes);
```

---

## Service Integration

### PartnerChangeService
Used by `PartnerChangeController` for business logic:

```typescript
await service.submitChangeRequest(
  partnerId,
  requestedBy,
  changeType,
  changeData
);

// Returns paginated results
await service.getPendingChangeRequests(status, offset, limit);
await service.getChangeHistory(partnerId, offset, limit);
```

### PartnerChangeApprovalService
Used by `ChangeApprovalController` for partner approvals:

```typescript
await service.approveChangeRequest(id, processedBy);
await service.rejectChangeRequest(id, processedBy, reason);
await service.getChangeRequestDetails(id);
await service.cancelChangeRequest(id, cancelledBy);
```

### EndUserChangeService
Used by `EndUserChangeController` for business logic:

```typescript
await service.submitChangeRequest(
  endUserId,
  requestedBy,
  changeType,
  changeData
);

// Returns paginated results
await service.getPendingChangeRequests(status, offset, limit);
await service.getChangeHistory(endUserId, offset, limit);
```

### EndUserChangeApprovalService
Used by `ChangeApprovalController` for end-user approvals:

```typescript
await service.approveChangeRequest(id, processedBy);
await service.rejectChangeRequest(id, processedBy, reason);
await service.getChangeRequestDetails(id);
await service.cancelChangeRequest(id, cancelledBy);
```

---

## Authentication & Authorization

### Who Can Do What?

| Action | Who | Auth Required | Notes |
|--------|-----|---------------|-------|
| Submit partner change | Partner | Yes (JWT) | Owner only |
| Submit end user change | End User | Yes (JWT) | Owner only |
| View pending changes | Admin | Yes + Admin role | All changes |
| View change history | Admin, Owner | Yes (JWT) | Admin: all, Owner: own |
| Approve change | Admin | Yes + Admin role | Status must be PENDING |
| Reject change | Admin | Yes + Admin role | With mandatory reason |
| Cancel change | Admin, Owner | Yes (JWT) | Status must be PENDING |

### JWT Token Verification
- Token extracted from httpOnly cookie: `req.cookies.token`
- User info attached to request: `req.user`
- User ID available as: `req.user.id`
- User type available as: `req.user.userType`

### Example Request Flow

**1. Partner submits change:**
```bash
POST /api/changes/partner/change-request
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "partnerId": "550e8400-e29b-41d4-a716-446655440000",
  "changeType": "CONTACT_UPDATE",
  "changeData": {
    "email": "new@company.com",
    "phone": "+1-234-567-8900"
  }
}
```

**Response (201 Created):**
```json
{
  "message": "Partner change request submitted successfully",
  "data": {
    "id": "650e8400-e29b-41d4-a716-446655440001",
    "partnerId": "550e8400-e29b-41d4-a716-446655440000",
    "changeType": "CONTACT_UPDATE",
    "status": "PENDING",
    "createdAt": "2024-01-15T10:30:00Z",
    "requestedBy": "user123"
  }
}
```

**2. Admin approves change:**
```bash
POST /api/changes/650e8400-e29b-41d4-a716-446655440001/approve
Authorization: Bearer <admin_jwt>
```

**Response (200 OK):**
```json
{
  "message": "Change request approved successfully",
  "data": {
    "id": "650e8400-e29b-41d4-a716-446655440001",
    "status": "APPROVED",
    "processedAt": "2024-01-15T11:00:00Z",
    "processedBy": "admin456"
  }
}
```

**3. Admin rejects change:**
```bash
POST /api/changes/650e8400-e29b-41d4-a716-446655440001/reject
Authorization: Bearer <admin_jwt>
Content-Type: application/json

{
  "rejectionReason": "Contact information does not match official records. Please provide updated company documents."
}
```

**Response (200 OK):**
```json
{
  "message": "Change request rejected successfully",
  "data": {
    "id": "650e8400-e29b-41d4-a716-446655440001",
    "status": "REJECTED",
    "rejectionReason": "Contact information does not match official records. Please provide updated company documents.",
    "processedAt": "2024-01-15T11:00:00Z",
    "processedBy": "admin456"
  }
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Scenario |
|------|----------|
| 200 | Successful GET/POST (except creation) |
| 201 | Successfully created change request |
| 400 | Invalid input, validation failed |
| 401 | Missing/invalid JWT token |
| 403 | Insufficient permissions (not admin, etc) |
| 404 | Change request not found |
| 500 | Server error |

### Error Response Format
```json
{
  "error": "Error message",
  "details": "Additional context (optional)"
}
```

### Validation Errors
```json
{
  "error": "Validation failed",
  "errors": [
    {
      "field": "changeData",
      "message": "Change data must be an object"
    }
  ]
}
```

---

## Pagination

Query parameters support pagination:

```bash
GET /api/changes/pending-changes?status=PENDING&limit=20&offset=0
```

**Query Parameters:**
- `status`: PENDING, APPROVED, REJECTED (default: PENDING)
- `limit`: Results per page (default: 20, max: 100)
- `offset`: Starting position (default: 0)

**Response Includes Pagination Info:**
```json
{
  "message": "...",
  "data": [...],
  "pagination": {
    "offset": 0,
    "limit": 20,
    "total": 45
  }
}
```

---

## Implementation Checklist

- [x] PartnerChangeController created
  - [x] POST /partner/change-request
  - [x] GET /pending-changes
  - [x] GET /partner/:partnerId/changes
  - [x] Validation rules defined
  - [x] Error handling implemented
  
- [x] EndUserChangeController created
  - [x] POST /enduser/change-request
  - [x] GET /enduser/pending-changes
  - [x] GET /enduser/:endUserId/changes
  - [x] Validation rules defined
  - [x] Error handling implemented

- [x] ChangeApprovalController created
  - [x] POST /:id/approve
  - [x] POST /:id/reject
  - [x] GET /:id
  - [x] POST /:id/cancel
  - [x] Validation rules defined
  - [x] Error handling implemented

- [x] changeRoutes.ts created
  - [x] All partner routes mapped
  - [x] All end-user routes mapped
  - [x] All approval routes mapped
  - [x] Authentication middleware applied
  - [x] Authorization middleware applied
  - [x] Validation middleware applied
  - [x] Documentation comments added

---

## Integration Steps

1. **Register routes in main app file:**
   ```typescript
   import changeRoutes from './routes/changeRoutes';
   app.use('/api/changes', changeRoutes);
   ```

2. **Ensure services exist:**
   - ✓ PartnerChangeService
   - ✓ PartnerChangeApprovalService
   - ✓ EndUserChangeService
   - ✓ EndUserChangeApprovalService

3. **Verify TypeORM entities exist:**
   - PartnerChangeRequest entity
   - EndUserChangeRequest entity
   - AppDataSource configuration

4. **Test endpoints:**
   - Use Postman/Insomnia collections
   - Include valid JWT token in Authorization header
   - Verify pagination works
   - Test error cases (validation failures, missing auth)

---

## Response Examples

### Success: Submit Change Request
```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": "Partner change request submitted successfully",
  "data": {
    "id": "uuid-1234",
    "partnerId": "uuid-partner",
    "changeType": "CONTACT_UPDATE",
    "status": "PENDING",
    "createdAt": "2024-01-15T10:30:00Z",
    "requestedBy": "user-123"
  }
}
```

### Success: Approve Request
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Change request approved successfully",
  "data": {
    "id": "uuid-1234",
    "status": "APPROVED",
    "processedAt": "2024-01-15T11:00:00Z",
    "processedBy": "admin-456"
  }
}
```

### Error: Missing Authentication
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": "Authentication required"
}
```

### Error: Validation Failed
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": "Validation failed",
  "errors": [
    {
      "field": "changeType",
      "message": "Invalid change type"
    }
  ]
}
```

### Error: Not Found
```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": "Change request not found",
  "details": "The specified change request does not exist"
}
```

---

## Testing Recommendations

### Unit Tests
- Test validation rules for each change type
- Test error handling (404, 400, 401, 403)
- Test pagination logic
- Test status transitions (PENDING → APPROVED/REJECTED)

### Integration Tests
- Submit change → Admin approves → Verify status changed
- Submit change → Admin rejects with reason → Verify rejection stored
- Get pending changes → Verify pagination works
- Get change history → Verify filtered by user ID

### Authorization Tests
- Partner can submit own changes
- End user can submit own changes
- Only admin can approve/reject
- Only admin can view pending changes
- Owner can view own change history

---

## Notes

- All timestamps are in UTC ISO 8601 format
- UUIDs are used for all IDs
- Pagination uses offset/limit pattern (not cursor-based)
- Change requests are immutable once approved/rejected
- Services handle TypeORM repository operations
- Controllers focus on HTTP request/response handling
- Middleware applied in order: authenticate → authorize → validate → controller
