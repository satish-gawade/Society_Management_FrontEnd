import { NavLink } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import {
  BsSpeedometer2,
  BsPeople,
  BsBuildings,
  BsHouseDoor,
  BsReceipt,
  BsExclamationTriangle,
  BsPersonBadge,
  BsMegaphone,
  BsTools,
  BsGraphUp,
  BsGear,
  BsJournalText,
  BsInbox,
} from 'react-icons/bs';
import { useAuth } from '@/hooks/useAuth';

interface SidebarProps {
  collapsed: boolean;
}

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  roles?: string[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', icon: <BsSpeedometer2 />, label: 'Dashboard' },
  { to: '/inbox', icon: <BsInbox />, label: 'Inbox' },
  { to: '/users', icon: <BsPeople />, label: 'Users', roles: ['SuperAdmin', 'SocietyAdmin'] },
  { to: '/society/buildings', icon: <BsBuildings />, label: 'Buildings', roles: ['SuperAdmin', 'SocietyAdmin'] },
  { to: '/units', icon: <BsHouseDoor />, label: 'Units', roles: ['SuperAdmin', 'SocietyAdmin'] },
  { to: '/billing', icon: <BsReceipt />, label: 'Billing', roles: ['SuperAdmin', 'SocietyAdmin', 'Accountant', 'Resident'] },
  { to: '/billing/ledger', icon: <BsJournalText />, label: 'Ledger', roles: ['SuperAdmin', 'SocietyAdmin', 'Accountant'] },
  { to: '/messaging', icon: <BsMegaphone />, label: 'Messaging', roles: ['SuperAdmin', 'SocietyAdmin'] },
  { to: '/announcements', icon: <BsMegaphone />, label: 'Announcements' },
  { to: '/vendors', icon: <BsTools />, label: 'Vendors', roles: ['SuperAdmin', 'SocietyAdmin'] },
  { to: '/reports', icon: <BsGraphUp />, label: 'Reports', roles: ['SuperAdmin', 'SocietyAdmin', 'Accountant'] },
  { to: '/settings', icon: <BsGear />, label: 'Settings', roles: ['SuperAdmin', 'SocietyAdmin'] },
];

export default function Sidebar({ collapsed }: SidebarProps) {
  const { hasAnyRole, user } = useAuth();

  // Determine visitor page link based on role
  const visitorLink = user?.roles?.includes('SecurityGuard')
    ? '/visitors/security'
    : '/visitors/pre-approvals';

  // Determine complaints page link based on role
  const complaintsLink = 
    user?.roles?.includes('SuperAdmin') || 
    user?.roles?.includes('SocietyAdmin') || 
    user?.roles?.includes('MaintenanceStaff')
      ? '/complaints/admin'
      : '/complaints';

  const visibleItems = navItems.filter(
    (item) => !item.roles || hasAnyRole(item.roles),
  );

  return (
    <div
      className={`sidebar bg-dark text-white d-flex flex-column ${collapsed ? 'sidebar-collapsed' : ''}`}
      style={{ width: collapsed ? 60 : 240, transition: 'width 0.2s', minHeight: '100vh' }}
    >
      <div className="p-3 border-bottom border-secondary text-center">
        {collapsed ? (
          <span className="fw-bold fs-5">SM</span>
        ) : (
          <span className="fw-bold">Society Mgmt</span>
        )}
      </div>

      <Nav className="flex-column flex-grow-1 py-2">
        {visibleItems.map((item) => (
          <Nav.Item key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `nav-link d-flex align-items-center gap-2 px-3 py-2 text-white ${isActive ? 'bg-primary bg-opacity-25 border-start border-3 border-primary' : 'border-start border-3 border-transparent'}`
              }
              title={collapsed ? item.label : undefined}
            >
              <span className="fs-5">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          </Nav.Item>
        ))}
        
        {/* Complaints - conditional link based on role */}
        <Nav.Item>
          <NavLink
            to={complaintsLink}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center gap-2 px-3 py-2 text-white ${isActive ? 'bg-primary bg-opacity-25 border-start border-3 border-primary' : 'border-start border-3 border-transparent'}`
            }
            title={collapsed ? 'Complaints' : undefined}
          >
            <span className="fs-5"><BsExclamationTriangle /></span>
            {!collapsed && <span>Complaints</span>}
          </NavLink>
        </Nav.Item>

        {/* Visitors - conditional link based on role */}
        {hasAnyRole(['SuperAdmin', 'SocietyAdmin', 'SecurityGuard', 'Resident']) && (
          <Nav.Item>
            <NavLink
              to={visitorLink}
              className={({ isActive }) =>
                `nav-link d-flex align-items-center gap-2 px-3 py-2 text-white ${isActive ? 'bg-primary bg-opacity-25 border-start border-3 border-primary' : 'border-start border-3 border-transparent'}`
              }
              title={collapsed ? 'Visitors' : undefined}
            >
              <span className="fs-5"><BsPersonBadge /></span>
              {!collapsed && <span>Visitors</span>}
            </NavLink>
          </Nav.Item>
        )}
      </Nav>

      {!collapsed && user && (
        <div className="p-3 border-top border-secondary small text-truncate">
          <div className="fw-semibold">{user.fullName}</div>
          <div className="text-muted small">{user.roles?.join(', ')}</div>
        </div>
      )}
    </div>
  );
}
