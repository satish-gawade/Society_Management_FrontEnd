import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100">
      <Row>
        <Col className="text-center">
          <h1 className="display-1 fw-bold text-muted">404</h1>
          <h3>Page Not Found</h3>
          <p className="text-muted mb-4">The page you are looking for does not exist.</p>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </Col>
      </Row>
    </Container>
  );
}
