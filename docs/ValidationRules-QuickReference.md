# Form Validation Quick Reference

## Validation Rules Summary

### LoginPage (OTP Login)

#### Mobile Number
- **Format**: Indian mobile (10 digits starting with 6, 7, 8, or 9)
- **Pattern**: `/^[6-9]\d{9}$/`
- **Example Valid**: `9876543210`, `7123456789`, `6999888777`
- **Example Invalid**: `1234567890` (starts with 1), `98765` (too short)

#### OTP
- **Format**: Exactly 6 digits
- **Pattern**: `/^\d{6}$/`
- **Example Valid**: `123456`, `000000`, `999999`
- **Example Invalid**: `1234` (too short), `12ab56` (non-numeric)

---

### AdminLoginPage

#### Username/Email
- **Format**: Valid email OR username (3+ chars, alphanumeric with . or _)
- **Email Pattern**: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- **Username Pattern**: `/^[a-zA-Z0-9._]{3,}$/`
- **Example Valid**: 
  - Email: `admin@society.com`, `user.name@test.co.in`
  - Username: `admin`, `admin_user`, `user.name`
- **Example Invalid**: `ab` (too short), `user name` (space), `a@` (invalid email)

#### Password
- **Format**: 8-50 characters
- **Min Length**: 8 characters
- **Max Length**: 50 characters
- **Example Valid**: `password123`, `SecurePass!`, `MyP@ssw0rd`
- **Example Invalid**: `pass` (too short), 51+ char string (too long)

---

### SetPasswordPage

#### New Password
- **Format**: 8+ characters with uppercase, lowercase, number, and special character
- **Requirements**:
  - ✅ Minimum 8 characters
  - ✅ At least one uppercase letter (A-Z)
  - ✅ At least one lowercase letter (a-z)
  - ✅ At least one number (0-9)
  - ✅ At least one special character (!@#$%^&*_+-)
- **Example Valid**: `SecureP@ss123`, `MyP@ssw0rd`, `Test$1234`
- **Example Invalid**:
  - `password` - no uppercase, number, or special
  - `PASSWORD` - no lowercase, number, or special
  - `Password123` - no special character
  - `Pass!` - too short

#### Confirm Password
- **Format**: Must exactly match New Password
- **Example Valid**: Same as new password
- **Example Invalid**: Any string that doesn't match

---

## Visual Feedback Legend

| State | Border Color | Icon | Message |
|-------|-------------|------|---------|
| **Untouched** | Gray | - | No message |
| **Invalid** | Red | ✗ | Error message explaining issue |
| **Valid** | Green | ✓ | Success message confirming correctness |
| **Disabled** | Gray (muted) | - | Field not editable |

---

## Real-time Validation Behavior

### Mobile Number Input
```
User types: 9       → No feedback (too short)
User types: 98      → No feedback (too short)
User types: 987...  → No feedback (too short)
User types: 9876543210 → ✅ Green "Valid mobile number"
```

### OTP Input
```
User types: 1       → No feedback (too short)
User types: 123456  → ✅ Green "OTP format is correct"
User types: 12ab56  → ❌ Red "OTP must be exactly 6 digits"
```

### Password Input (Set Password)
```
User types: pass                → ❌ Red "Password must be at least 8 characters"
User types: password            → ❌ Red "Must contain at least one uppercase letter"
User types: Password            → ❌ Red "Must contain at least one number"
User types: Password1           → ❌ Red "Must contain at least one special character"
User types: Password1!          → ✅ Green "Password meets all requirements"
```

---

## Common Validation Errors

### Mobile Number
- `Mobile number is required` - Field is empty
- `Enter a valid Indian mobile number (10 digits starting with 6-9)` - Wrong format
- `Mobile number must be exactly 10 digits` - Wrong length

### OTP
- `OTP is required` - Field is empty
- `OTP must be exactly 6 digits` - Wrong format or length

### Admin Username
- `Username or email is required` - Field is empty
- `Enter a valid email or username (min 3 characters, alphanumeric with . or _)` - Wrong format

### Admin Password
- `Password is required` - Field is empty
- `Password must be at least 8 characters` - Too short
- `Password must not exceed 50 characters` - Too long

### Set Password
- `Password must be at least 8 characters` - Too short
- `Must contain at least one uppercase letter` - Missing A-Z
- `Must contain at least one lowercase letter` - Missing a-z
- `Must contain at least one number` - Missing 0-9
- `Must contain at least one special character` - Missing symbol
- `Passwords do not match` - Confirm doesn't match new password

---

## Testing Checklist

- [ ] Mobile starts with 6, 7, 8, or 9
- [ ] Mobile is exactly 10 digits
- [ ] OTP is exactly 6 digits
- [ ] Admin username is valid email OR 3+ char username
- [ ] Admin password is 8-50 characters
- [ ] New password meets all 4 requirements
- [ ] Confirm password matches new password
- [ ] Green checkmark appears for valid inputs
- [ ] Red error appears for invalid inputs
- [ ] Error messages are clear and helpful
- [ ] Helper text explains requirements

---

## Accessibility Features

- ✅ `autocomplete="username"` on admin username field
- ✅ `autocomplete="current-password"` on login password field
- ✅ `autocomplete="new-password"` on set password fields
- ✅ `inputMode="numeric"` on OTP field for mobile keyboard
- ✅ `type="tel"` on mobile number field
- ✅ Proper label associations
- ✅ Error messages linked to inputs
- ✅ Success messages for screen readers

---

**Last Updated**: March 26, 2026  
**Version**: 1.0
