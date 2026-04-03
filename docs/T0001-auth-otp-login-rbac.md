# T0001 — Auth OTP Login & RBAC

## Task Summary

| Field | Value |
|-------|-------|
| **Task ID** | T0001 |
| **Epic** | EPIC-1 Authentication |
| **Title** | OTP Login & RBAC |
| **Status** | Completed |
| **API Endpoints** | `POST /api/Auth/request-otp`, `POST /api/Auth/verify-otp`, `POST /api/Auth/login`, `POST /api/Auth/refresh`, `POST /api/Auth/logout`, `POST /api/Auth/set-password`, `GET /api/Auth/login-history` |
| **Backend** | URM |
| **Dependencies** | DB, Redis |

---

## Acceptance Criteria

- [x] User can login using mobile number via OTP
- [x] OTP is requested, throttled, and validated
- [x] Admin can login with username/password
- [x] JWT access token + refresh token stored securely
- [x] Token auto-refresh on 401 with request queuing
- [x] Role-based access control enforced on routes
- [x] Logout (single device + all devices)
- [x] Login history viewable
- [x] Set/Change password functionality
- [x] Session management via user dropdown menu

---

## Files Created / Modified

### Config
| File | Purpose |
|------|---------|
| `src/config/api.ts` | API base URL from env |
| `src/config/roles.ts` | Role constants and labels |
| `src/config/queryClient.ts` | React Query client config |

### Types
| File | Purpose |
|------|---------|
| `src/types/api.ts` | All API request/response TypeScript interfaces |

### Services (API Layer)
| File | Purpose |
|------|---------|
| `src/services/apiClient.ts` | Axios instance with JWT interceptor + silent token refresh |
| `src/services/authService.ts` | Auth API calls (requestOtp, verifyOtp, login, logout, setPassword, getLoginHistory) |

### Context & Hooks
| File | Purpose |
|------|---------|
| `src/context/AuthContext.tsx` | Auth state provider — user, tokens, RBAC helpers |
| `src/hooks/useAuth.ts` | `useAuth()` — access auth context (hasRole, hasAnyRole, isAdmin) |
| `src/hooks/useAuthMutations.ts` | React Query mutations: `useRequestOtp`, `useVerifyOtp`, `useAdminLogin`, `useLogout` |
| `src/hooks/useSessionManagement.ts` | `useLoginHistory` (query), `useSetPassword` (mutation) |

### Pages
| File | Purpose |
|------|---------|
| `src/pages/auth/LoginPage.tsx` | OTP login — mobile input → OTP with timer → verify & redirect |
| `src/pages/auth/AdminLoginPage.tsx` | Admin login — username/password form |
| `src/pages/auth/LoginHistoryPage.tsx` | Table of login history entries |
| `src/pages/auth/SetPasswordPage.tsx` | Set/change password form with validation |

### Components
| File | Purpose |
|------|---------|
| `src/components/auth/ProtectedRoute.tsx` | Route guard — redirects unauthenticated/unauthorized users |
| `src/components/layout/AppLayout.tsx` | Main layout shell (sidebar + topnav + outlet) |
| `src/components/layout/Sidebar.tsx` | Collapsible sidebar with role-filtered nav items |
| `src/components/layout/TopNav.tsx` | Top navbar with user dropdown (login history, set password, logout) |

### Routing & App Shell
| File | Purpose |
|------|---------|
| `src/router.tsx` | All routes with RBAC guards |
| `src/App.tsx` | Root component — providers (QueryClient, Auth, Router, Toast) |
| `src/main.tsx` | Entry point |
| `src/styles/app.scss` | Bootstrap + custom styles |

### Utilities
| File | Purpose |
|------|---------|
| `src/utils/errorHandler.ts` | Centralized API error → toast mapper |

---

## API Integration Details

### Request OTP
- **Endpoint:** `POST /api/Auth/request-otp`
- **Body:** `{ mobile, purpose: "LOGIN" }`
- **Handles:** cooldown timer, lockout, remaining attempts

### Verify OTP
- **Endpoint:** `POST /api/Auth/verify-otp`
- **Body:** `{ mobile, otp, deviceType: "WEB" }`
- **On success:** stores accessToken, refreshToken, user in localStorage → redirects to `/dashboard`

### Admin Login
- **Endpoint:** `POST /api/Auth/login`
- **Body:** `{ username, password, deviceType: "WEB" }`
- **Same token flow as OTP verify**

### Token Refresh
- **Endpoint:** `POST /api/Auth/refresh`
- **Triggered:** automatically on 401 via Axios response interceptor
- **Queuing:** concurrent failed requests are queued and retried after refresh

### Logout
- **Endpoint:** `POST /api/Auth/logout`
- **Body:** `{ refreshToken, logoutFromAllDevices }`
- **Clears:** localStorage + auth context → redirects to `/login`

### Set Password
- **Endpoint:** `POST /api/Auth/set-password`
- **Validation:** min 8 chars, uppercase, lowercase, number, special char, confirmation match

### Login History
- **Endpoint:** `GET /api/Auth/login-history`
- **Displays:** date/time, device, IP, location, status

---

## RBAC Roles

| Role | Access Level |
|------|-------------|
| SuperAdmin | Full system access |
| SocietyAdmin | Full society management |
| Resident | Own bills, complaints, visitors, announcements |
| SecurityGuard | Visitor/delivery management |
| Accountant | Financial management |
| MaintenanceStaff | Complaint handling |

### Route Guards
- `/users/*` — SuperAdmin, SocietyAdmin
- `/society/*` — SuperAdmin, SocietyAdmin
- `/vendors/*` — SuperAdmin, SocietyAdmin
- `/reports/*` — SuperAdmin, SocietyAdmin, Accountant
- `/settings/*` — SuperAdmin, SocietyAdmin
- `/billing/*`, `/complaints/*`, `/visitors/*`, `/announcements/*` — All authenticated
