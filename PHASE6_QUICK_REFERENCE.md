# Phase 6 Backend Controllers - Quick Reference

## Files Created
```
backend/src/
├── controllers/
│   ├── PartnerChangeController.ts       ✅ NEW
│   ├── EndUserChangeController.ts       ✅ NEW
│   ├── ChangeApprovalController.ts      ✅ NEW
│   └── PHASE6_IMPLEMENTATION.md         ✅ NEW (full docs)
├── routes/
│   └── changeRoutes.ts                  ✅ NEW
```

## API Endpoints Summary

### Partner Changes
```
POST   /api/changes/partner/change-request
       Submit partner change request
       Auth: Any authenticated user
       Body: { partnerId, changeType, changeData }

GET    /api/changes/pending-changes
       Get pending partner changes (with filtering)
       Auth: Admin required
       Query: status, limit, offset

GET    /api/changes/partner/:partnerId/changes
       Get change history for partner
       Auth: Any authenticated user
```

### End User Changes
```
POST   /api/changes/enduser/change-request
       Submit end user change request
       Auth: Any authenticated user
       Body: { endUserId, changeType, changeData }

GET    /api/changes/enduser/pending-changes
       Get pending end user changes
       Auth: Admin required
       Query: status, limit, offset

GET    /api/changes/enduser/:endUserId/changes
       Get change history for end user
       Auth: Any authenticated user
```

### Change Approvals (Admin Only)
```
POST   /api/changes/:id/approve
       Approve a change request
       Auth: Admin required
       Body: {} (empty, id from URL)

POST   /api/changes/:id/reject
       Reject a change request
       Auth: Admin required
       Body: { rejectionReason }

GET    /api/changes/:id
       Get change request details
       Auth: Any authenticated user

POST   /api/changes/:id/cancel
       Cancel a pending change request
       Auth: Admin or request owner
       Body: {} (empty, id from URL)
```

## Change Types Supported

### Partner Changes
- `CONTACT_UPDATE` - Contact info
- `PAYMENT_METHOD_CHANGE` - Payment method
- `SERVICE_TIER_CHANGE` - Service level
- `COMPANY_INFO_UPDATE` - Company details
- `ADDRESS_CHANGE` - Company address

### End User Changes
- `PROFILE_UPDATE` - Profile info
- `CONTACT_CHANGE` - Contact details
- `ADDRESS_CHANGE` - User address
- `NOTIFICATION_PREFERENCES` - Notification settings
- `ACCOUNT_SETTINGS` - Account options
- `DATA_EXPORT_REQUEST` - Export personal data

## Request/Response Examples

### 1. Submit Partner Change
```bash
curl -X POST http://localhost:3000/api/changes/partner/change-request \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{
    "partnerId": "550e8400-e29b-41d4-a716-446655440000",
    "changeType": "CONTACT_UPDATE",
    "changeData": {
      "email": "new@company.com",
      "phone": "+1-234-567-8900"
    }
  }'
```

Response (201 Created):
```json
{
  "message": "Partner change request submitted successfully",
  "data": {
    "id": "650e8400-e29b-41d4-a716-446655440001",
    "partnerId": "550e8400-e29b-41d4-a716-446655440000",
    "changeType": "CONTACT_UPDATE",
    "status": "PENDING",
    "createdAt": "2024-01-15T10:30:00Z",
    "requestedBy": "user-123"
  }
}
```

### 2. Get Pending Changes (Admin)
```bash
curl -X GET "http://localhost:3000/api/changes/pending-changes?status=PENDING&limit=20&offset=0" \
  -H "Authorization: Bearer ADMIN_JWT"
```

Response (200 OK):
```json
{
  "message": "Pending partner change requests retrieved successfully",
  "data": [
    {
      "id": "650e8400-e29b-41d4-a716-446655440001",
      "partnerId": "550e8400-e29b-41d4-a716-446655440000",
      "changeType": "CONTACT_UPDATE",
      "status": "PENDING",
      "createdAt": "2024-01-15T10:30:00Z",
      "requestedBy": "user-123"
    }
  ],
  "pagination": {
    "offset": 0,
    "limit": 20,
    "total": 42
  }
}
```

### 3. Approve Change (Admin)
```bash
curl -X POST http://localhost:3000/api/changes/650e8400-e29b-41d4-a716-446655440001/approve \
  -H "Authorization: Bearer ADMIN_JWT"
```

Response (200 OK):
```json
{
  "message": "Change request approved successfully",
  "data": {
    "id": "650e8400-e29b-41d4-a716-446655440001",
    "status": "APPROVED",
    "processedAt": "2024-01-15T11:00:00Z",
    "processedBy": "admin-456"
  }
}
```

### 4. Reject Change (Admin)
```bash
curl -X POST http://localhost:3000/api/changes/650e8400-e29b-41d4-a716-446655440001/reject \
  -H "Authorization: Bearer ADMIN_JWT" \
  -H "Content-Type: application/json" \
  -d '{
    "rejectionReason": "Contact information does not match official records. Please provide updated company documents."
  }'
```

Response (200 OK):
```json
{
  "message": "Change request rejected successfully",
  "data": {
    "id": "650e8400-e29b-41d4-a716-446655440001",
    "status": "REJECTED",
    "rejectionReason": "Contact information does not match official records. Please provide updated company documents.",
    "processedAt": "2024-01-15T11:00:00Z",
    "processedBy": "admin-456"
  }
}
```

## Integration Checklist

- [ ] Routes registered in main app: `app.use('/api/changes', changeRoutes);`
- [ ] Services exist and are functional
- [ ] TypeORM entities created (PartnerChangeRequest, EndUserChangeRequest)
- [ ] AppDataSource configured correctly
- [ ] JWT authentication middleware working
- [ ] Admin authorization checks in place
- [ ] Test endpoints with valid JWT tokens
- [ ] Test validation (missing fields, invalid types)
- [ ] Test error cases (404, 403, etc.)
- [ ] Database migrations applied (if needed)

## Key Features

✅ **Authentication**: JWT token from httpOnly cookies
✅ **Authorization**: Role-based (Admin for approvals)
✅ **Validation**: Express-validator with custom rules
✅ **Error Handling**: Consistent error responses with HTTP codes
✅ **Pagination**: Offset/limit based with total count
✅ **Status Tracking**: PENDING → APPROVED/REJECTED workflow
✅ **User Tracking**: Track who created and processed changes
✅ **Timestamps**: ISO 8601 UTC format for all dates
✅ **Documentation**: Inline code comments and JSDoc
✅ **Middleware**: Composable authenticate → authorize → validate → handler

## Code Quality

- Follows existing codebase patterns
- Uses `asyncHandler` for error handling
- Consistent naming conventions
- Full JSDoc comments on all methods
- Proper TypeScript typing
- Input validation before processing
- Secure JWT extraction from cookies
- Status code best practices
- Pagination support
