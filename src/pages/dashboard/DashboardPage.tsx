import { Container, Row, Col, Card } from 'react-bootstrap';
import {
  BsBuildings,
  BsReceipt,
  BsExclamationTriangle,
  BsPersonBadge,
} from 'react-icons/bs';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();

  return (
    <Container fluid>
      <h4 className="mb-4">
        Welcome back, <span className="text-primary">{user?.fullName}</span>
      </h4>

      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bg-primary bg-opacity-10 rounded-3 p-3">
                <BsBuildings size={24} className="text-primary" />
              </div>
              <div>
                <div className="text-muted small">Society</div>
                <div className="fw-bold fs-5">{user?.societyName || '—'}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bg-success bg-opacity-10 rounded-3 p-3">
                <BsReceipt size={24} className="text-success" />
              </div>
              <div>
                <div className="text-muted small">Pending Bills</div>
                <div className="fw-bold fs-5">—</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bg-warning bg-opacity-10 rounded-3 p-3">
                <BsExclamationTriangle size={24} className="text-warning" />
              </div>
              <div>
                <div className="text-muted small">Open Complaints</div>
                <div className="fw-bold fs-5">—</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="d-flex align-items-center gap-3">
              <div className="bg-info bg-opacity-10 rounded-3 p-3">
                <BsPersonBadge size={24} className="text-info" />
              </div>
              <div>
                <div className="text-muted small">Visitors Today</div>
                <div className="fw-bold fs-5">—</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {isAdmin() && (
        <Row className="g-3">
          <Col xs={12} lg={8}>
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <Card.Title>Collection Trends</Card.Title>
                <div className="text-muted text-center py-5">
                  Chart will be integrated with Dashboard KPI API
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={12} lg={4}>
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <Card.Title>Recent Activities</Card.Title>
                <div className="text-muted text-center py-5">
                  Activity feed coming soon
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
}
