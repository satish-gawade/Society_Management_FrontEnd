import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { LoginPage, AdminLoginPage, LoginHistoryPage, SetPasswordPage } from '@/pages/auth';
import { DashboardPage } from '@/pages/dashboard';
import { BuildingsPage } from '@/pages/society';
import { UsersPage } from '@/pages/users';
import { UnitsPage, UnitMembersPage } from '@/pages/units';
import { BillsPage, MaintenanceRulesPage, BillGenerationPage, BillGenerationSchedulePage, NumberGeneratorPage, AdminLedgerPage } from '@/pages/billing';
import { SecurityVisitorPage, ResidentVisitorPage } from '@/pages/visitors';
import { ResidentComplaintsPage, AdminComplaintsPage } from '@/pages/complaints';
import { MessagingPage, MessageComposePage, MessageAnalyticsPage, ResidentInboxPage } from '@/pages/messaging';
import { VendorsPage } from '@/pages/vendors';
import { ProfilePage } from '@/pages/profile';
import UnauthorizedPage from '@/pages/UnauthorizedPage';
import NotFoundPage from '@/pages/NotFoundPage';

const router = createBrowserRouter([
  // Public routes
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/admin-login',
    element: <AdminLoginPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },

  // Protected routes with layout
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'login-history',
        element: <LoginHistoryPage />,
      },
      {
        path: 'set-password',
        element: <SetPasswordPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },

      // User Management
      {
        path: 'users',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <UsersPage />
          </ProtectedRoute>
        ),
      },
      
      // Units Management
      {
        path: 'units',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <UnitsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'units/:unitId/members',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <UnitMembersPage />
          </ProtectedRoute>
        ),
      },
      
      {
        path: 'society',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <PlaceholderPage title="Society Setup" />
          </ProtectedRoute>
        ),
        children: [
          {
            path: 'buildings',
            element: <BuildingsPage />,
          },
        ],
      },
      
      // Billing & Payments
      {
        path: 'billing',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'Accountant', 'Resident']}>
            <BillsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'billing/maintenance-rules',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <MaintenanceRulesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'billing/generate-bills',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <BillGenerationPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'billing/scheduled-jobs',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <BillGenerationSchedulePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'billing/number-generator',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <NumberGeneratorPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'billing/ledger',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'Accountant']}>
            <AdminLedgerPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'complaints',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'Resident', 'MaintenanceStaff']}>
            <ResidentComplaintsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'complaints/admin',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'MaintenanceStaff']}>
            <AdminComplaintsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'visitors/security',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'SecurityGuard']}>
            <SecurityVisitorPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'visitors/pre-approvals',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'Resident']}>
            <ResidentVisitorPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'messaging',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <MessagingPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'messaging/compose',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <MessageComposePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'messaging/:messageId/analytics',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <MessageAnalyticsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'inbox',
        element: (
          <ProtectedRoute roles={['Resident', 'SuperAdmin', 'SocietyAdmin', 'Accountant', 'SecurityGuard', 'MaintenanceStaff']}>
            <ResidentInboxPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'announcements/*',
        element: <PlaceholderPage title="Announcements" />,
      },
      {
        path: 'vendors',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <VendorsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reports/*',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin', 'Accountant']}>
            <PlaceholderPage title="Reports" />
          </ProtectedRoute>
        ),
      },
      {
        path: 'settings/*',
        element: (
          <ProtectedRoute roles={['SuperAdmin', 'SocietyAdmin']}>
            <PlaceholderPage title="Settings" />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // Catch-all
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="text-center py-5">
      <h4>{title}</h4>
      <p className="text-muted">This module will be implemented in upcoming tasks.</p>
    </div>
  );
}

export default router;
