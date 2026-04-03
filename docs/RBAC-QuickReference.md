# RBAC Quick Reference Guide

## 🚀 Quick Start

### Import What You Need

```typescript
// Permissions
import { PERMISSIONS } from '@/config/permissions';

// Roles
import { ROLES, getRoleColor, getRoleLabel } from '@/config/roles';

// Hooks
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';

// Components
import {
  HasRole,
  HasPermission,
  AdminOnly,
  SuperAdminOnly,
  ProtectedRoute,
} from '@/components/auth';
```

---

## 🎯 Common Use Cases

### 1. Hide/Show Button Based on Permission

```tsx
<HasPermission permission={PERMISSIONS.USERS_CREATE}>
  <button>Create User</button>
</HasPermission>
```

### 2. Check Multiple Permissions (ANY)

```tsx
<HasPermission
  permission={[
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_DELETE
  ]}
>
  <UserActions />
</HasPermission>
```

### 3. Require All Permissions

```tsx
<HasPermission
  permission={[
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_DELETE
  ]}
  matchAll
>
  {/* User must have BOTH permissions */}
  <AdvancedActions />
</HasPermission>
```

### 4. Role-Based Rendering

```tsx
<HasRole roles={['SuperAdmin', 'SocietyAdmin']}>
  <AdminPanel />
</HasRole>
```

### 5. Hook-Based Permission Check

```tsx
function MyComponent() {
  const { hasPermission } = usePermissions();
  
  const canCreate = hasPermission(PERMISSIONS.USERS_CREATE);
  const canEdit = hasPermission(PERMISSIONS.USERS_UPDATE);
  
  return (
    <div>
      {canCreate && <CreateButton />}
      {canEdit && <EditButton />}
    </div>
  );
}
```

### 6. Admin-Only Content

```tsx
<AdminOnly>
  <SystemSettings />
</AdminOnly>
```

### 7. Protected Route

```tsx
// In router
{
  path: 'admin',
  element: (
    <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
      <AdminPage />
    </ProtectedRoute>
  )
}
```

### 8. Display Role Badges

```tsx
import { getRoleColor, getRoleLabel } from '@/config/roles';
import { Badge } from 'react-bootstrap';

<Badge bg={getRoleColor(user.role)}>
  {getRoleLabel(user.role)}
</Badge>
```

---

## 📊 Role Capabilities

### SuperAdmin
- ✅ Everything (all permissions)

### SocietyAdmin
- ✅ User management
- ✅ Society settings
- ✅ Billing & payments
- ✅ All complaints
- ✅ Vendors & expenses
- ✅ Reports & analytics

### Accountant
- ✅ All billing operations
- ✅ Payment processing
- ✅ Expense management
- ✅ Financial reports

### MaintenanceStaff
- ✅ View/manage all complaints
- ✅ Update complaint status
- ✅ View vendors

### SecurityGuard
- ✅ Visitor management
- ✅ Delivery management
- ✅ View announcements

### Resident
- ✅ View own bills
- ✅ Make payments
- ✅ Create complaints
- ✅ Pre-approve visitors

---

## 🔑 Permission Categories

### User Management
```typescript
PERMISSIONS.USERS_VIEW
PERMISSIONS.USERS_CREATE
PERMISSIONS.USERS_UPDATE
PERMISSIONS.USERS_DELETE
PERMISSIONS.USERS_MANAGE_ROLES
PERMISSIONS.USERS_IMPORT
PERMISSIONS.USERS_EXPORT
```

### Billing
```typescript
PERMISSIONS.BILLING_VIEW_ALL
PERMISSIONS.BILLING_VIEW_OWN
PERMISSIONS.BILLING_CREATE
PERMISSIONS.BILLING_GENERATE
PERMISSIONS.BILLING_APPROVE_PAYMENT
```

### Complaints
```typescript
PERMISSIONS.COMPLAINTS_VIEW_ALL
PERMISSIONS.COMPLAINTS_VIEW_OWN
PERMISSIONS.COMPLAINTS_CREATE
PERMISSIONS.COMPLAINTS_UPDATE
PERMISSIONS.COMPLAINTS_ASSIGN
PERMISSIONS.COMPLAINTS_RESOLVE
```

### Visitors
```typescript
PERMISSIONS.VISITORS_VIEW
PERMISSIONS.VISITORS_CREATE
PERMISSIONS.VISITORS_CHECKOUT
PERMISSIONS.VISITORS_PRE_APPROVE
```

---

## 💡 Best Practices

### ✅ DO

```tsx
// Use permission checks for features
<HasPermission permission={PERMISSIONS.USERS_CREATE}>
  <CreateButton />
</HasPermission>

// Provide fallbacks
<HasRole roles="Admin" fallback={<AccessDenied />}>
  <Content />
</HasRole>

// Use hooks for logic
const { hasPermission } = usePermissions();
if (hasPermission(PERMISSIONS.USERS_DELETE)) {
  // Show delete option
}
```

### ❌ DON'T

```tsx
// Don't hardcode role checks
{user.roles.includes('SuperAdmin') && <Button />}

// Don't use string literals
<HasPermission permission="users.create"> {/* Use constant */}

// Don't check roles for specific features
<HasRole roles="SocietyAdmin"> {/* Use permission instead */}
  <CreateButton />
</HasRole>
```

---

## 🧪 Testing Your Changes

### 1. Check Permission Logic

```tsx
const { getUserPermissions } = usePermissions();
console.log(getUserPermissions());
```

### 2. Test Different Roles

Login as different users and verify:
- UI elements show/hide correctly
- Routes are protected
- Actions are enabled/disabled

### 3. Verify Type Safety

TypeScript should catch:
- Invalid permission keys
- Wrong component props
- Missing required fields

---

## 📖 Full Documentation

See [T0011-rbac-policies-completion.md](./T0011-rbac-policies-completion.md) for:
- Complete permission list
- Role descriptions
- Detailed examples
- Security features
- Best practices

---

## 🆘 Need Help?

### Common Issues

**Q: Component not rendering?**  
A: Check user has required permission/role in browser console:
```tsx
const { hasPermission } = usePermissions();
console.log(hasPermission(PERMISSIONS.YOUR_PERMISSION));
```

**Q: Route not protected?**  
A: Ensure ProtectedRoute wraps the element:
```tsx
<ProtectedRoute roles={['Admin']}>
  <YourPage />
</ProtectedRoute>
```

**Q: How to add new permission?**  
A: 
1. Add to `PERMISSIONS` in `permissions.ts`
2. Add to role mapping in `ROLE_PERMISSIONS`
3. Add description in `PERMISSION_DESCRIPTIONS`
4. Use in components with `HasPermission`

---

**Quick Reference v1.0**  
**Last Updated:** March 26, 2026
