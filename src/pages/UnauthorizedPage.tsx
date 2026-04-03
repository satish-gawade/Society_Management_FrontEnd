import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { BsShieldExclamation } from 'react-icons/bs';

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100">
      <Row>
        <Col className="text-center">
          <BsShieldExclamation size={64} className="text-danger mb-3" />
          <h2>Access Denied</h2>
          <p className="text-muted mb-4">You do not have permission to access this page.</p>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </Col>
      </Row>
    </Container>
  );
}
