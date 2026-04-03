import { Navbar, Container, Button, Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { BsList, BsBoxArrowRight, BsPersonCircle, BsClockHistory, BsShieldLock } from 'react-icons/bs';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/hooks/useAuthMutations';

interface TopNavProps {
  onToggleSidebar: () => void;
}

export default function TopNav({ onToggleSidebar }: TopNavProps) {
  const { user } = useAuth();
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <Navbar bg="white" className="border-bottom shadow-sm px-3">
      <Container fluid className="d-flex justify-content-between align-items-center">
        <Button variant="link" className="text-dark p-0" onClick={onToggleSidebar}>
          <BsList size={24} />
        </Button>

        <Dropdown align="end">
          <Dropdown.Toggle variant="link" className="text-dark text-decoration-none d-flex align-items-center gap-2">
            <BsPersonCircle size={20} />
            <span className="d-none d-md-inline">{user?.fullName || 'User'}</span>
          </Dropdown.Toggle>

          <Dropdown.Menu>
            <Dropdown.Header>
              {user?.fullName}
              <br />
              <small className="text-muted">{user?.mobile}</small>
            </Dropdown.Header>
            <Dropdown.Divider />
            <Dropdown.Item onClick={() => navigate('/login-history')}>
              <BsClockHistory className="me-2" />
              Login History
            </Dropdown.Item>
            <Dropdown.Item onClick={() => navigate('/set-password')}>
              <BsShieldLock className="me-2" />
              Set Password
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item
              onClick={() => logout.mutate()}
              className="text-danger"
            >
              <BsBoxArrowRight className="me-2" />
              Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Container>
    </Navbar>
  );
}
