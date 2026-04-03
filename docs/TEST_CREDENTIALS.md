# Test Credentials

Test user accounts for frontend testing across all roles.

## Test Users by Role

### 1. SuperAdmin
**Username:** `superadmin@test.com`  
**Password:** `Super@123`  
**Mobile:** `9999999999`  
**Access:** Full system access, can manage all societies

---

### 2. SocietyAdmin
**Username:** `admin@test.com`  
**Password:** `Admin@123`  
**Mobile:** `9999999998`  
**Access:** Society management, users, units, billing, vendors, complaints

---

### 3. Accountant
**Username:** `accountant@test.com`  
**Password:** `Account@123`  
**Mobile:** `9999999997`  
**Access:** Bills, payments, ledger, receipts, financial reports

---

### 4. Resident
**Username:** `resident@test.com`  
**Password:** `Resident@123`  
**Mobile:** `9999999996`  
**Access:** Inbox, complaints, visitor pre-approvals, profile, bills/payments

---

### 5. SecurityGuard
**Username:** `security@test.com`  
**Password:** `Security@123`  
**Mobile:** `9999999995`  
**Access:** Visitor management, entry logs, pre-approval verification

---

### 6. MaintenanceStaff
**Username:** `maintenance@test.com`  
**Password:** `Maint@123`  
**Mobile:** `9999999994`  
**Access:** Assigned complaints, work orders, task management

---

## Login Instructions

### For Residents (OTP Login)
1. Go to login page
2. Enter mobile number (e.g., `9999999996`)
3. Click "Send OTP"
4. Enter OTP (check backend logs or use test OTP: `123456` if configured)
5. For first-time login, set password when prompted

### For Admin/Staff (Username/Password Login)
1. Go to admin login page (`/auth/admin`)
2. Enter username and password
3. Click "Login"

---

## Testing Scenarios

### Test SuperAdmin Features
- Multi-society management
- System-wide settings
- User role assignments
- All administrative functions

### Test SocietyAdmin Features
- Unit members management (`/units/:unitId/members`)
- Vendor management (`/vendors`)
- Complaint board (`/complaints/admin`)
- Targeted messaging (`/messaging`)
- Admin ledger (`/billing/ledger`)

### Test Accountant Features
- View ledger (`/billing/ledger`)
- Generate bills
- Process payments
- Export financial reports

### Test Resident Features
- View inbox (`/inbox`)
- Acknowledge messages
- Create complaints (`/complaints`)
- Visitor pre-approvals (`/visitors/pre-approvals`)
- View personal bills

### Test SecurityGuard Features
- Security dashboard (`/visitors/security`)
- Verify pre-approvals
- Entry/exit logs

### Test MaintenanceStaff Features
- View assigned complaints
- Update work status
- Complete work orders

---

## Notes

- **Password Requirements:** Minimum 8 characters, at least one uppercase, one lowercase, one number, one special character
- **OTP for Testing:** Configure backend to use fixed OTP `123456` in test/dev mode
- **Society ID:** All test users (except SuperAdmin) should be associated with Society ID: `1`
- **Token Expiry:** JWT tokens expire after 24 hours, refresh tokens after 7 days
- **Multi-Role Testing:** To test role switching, log out and log in with different credentials

---

## Backend Setup Required

Ensure your backend has these test users seeded with:
1. Correct role assignments
2. Active status
3. Email verification completed (if required)
4. Associated with test society
5. Mobile numbers verified

Example SQL for seeding (adapt to your backend schema):
```sql
-- Insert test users with hashed passwords
-- Ensure passwords are hashed using your backend's hashing algorithm (e.g., bcrypt)
```

---

## Security Warning

⚠️ **IMPORTANT:** These are test credentials for development/staging environments only.  
🔒 **NEVER** use these credentials in production.  
🗑️ Delete all test accounts before deploying to production.
