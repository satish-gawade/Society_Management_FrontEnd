import { useState, useMemo } from 'react';
import {
  Container,
  Card,
  Table,
  Badge,
  Spinner,
  Alert,
  Row,
  Col,
  Form,
  InputGroup,
  Button,
} from 'react-bootstrap';
import {
  BsClockHistory,
  BsCheckCircleFill,
  BsXCircleFill,
  BsFilter,
  BsX,
  BsLaptop,
  BsPhone,
  BsTablet,
} from 'react-icons/bs';
import { useLoginHistory } from '@/hooks/useSessionManagement';
import type { LoginHistoryEntry } from '@/types/api';

export default function LoginHistoryPage() {
  const { data: history, isLoading, isError } = useLoginHistory();
  const [deviceFilter, setDeviceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Filter and search logic
  const filteredHistory = useMemo(() => {
    if (!history) return [];

    return history.filter((entry: LoginHistoryEntry) => {
      // Device filter
      if (deviceFilter !== 'all' && entry.deviceType?.toLowerCase() !== deviceFilter) {
        return false;
      }

      // Status filter
      if (statusFilter !== 'all' && entry.status?.toLowerCase() !== statusFilter) {
        return false;
      }

      // Search term (IP, location, user agent)
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        return (
          entry.ipAddress?.toLowerCase().includes(search) ||
          entry.location?.toLowerCase().includes(search) ||
          entry.userAgent?.toLowerCase().includes(search)
        );
      }

      return true;
    });
  }, [history, deviceFilter, statusFilter, searchTerm]);

  const clearFilters = () => {
    setDeviceFilter('all');
    setStatusFilter('all');
    setSearchTerm('');
  };

  const hasActiveFilters = deviceFilter !== 'all' || statusFilter !== 'all' || searchTerm !== '';

  const getDeviceIcon = (deviceType?: string) => {
    const type = deviceType?.toLowerCase();
    if (type?.includes('android') || type?.includes('ios') || type === 'mobile') {
      return <BsPhone className="me-1" />;
    }
    if (type?.includes('tablet')) {
      return <BsTablet className="me-1" />;
    }
    return <BsLaptop className="me-1" />;
  };

  const getDeviceBadgeColor = (deviceType?: string) => {
    const type = deviceType?.toLowerCase();
    if (type?.includes('android')) return 'success';
    if (type?.includes('ios')) return 'info';
    if (type === 'web') return 'primary';
    return 'secondary';
  };

  return (
    <Container fluid>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <BsClockHistory size={24} className="text-primary" />
          <h4 className="mb-0">Login History</h4>
        </div>
        {history && history.length > 0 && (
          <Badge bg="light" text="dark" className="fs-6">
            {filteredHistory.length} of {history.length} records
          </Badge>
        )}
      </div>

      {/* Filters */}
      {history && history.length > 0 && (
        <Card className="border-0 shadow-sm mb-3">
          <Card.Body>
            <div className="d-flex align-items-center gap-2 mb-3">
              <BsFilter size={20} />
              <h6 className="mb-0">Filters</h6>
              {hasActiveFilters && (
                <Button
                  variant="link"
                  size="sm"
                  className="text-decoration-none p-0 ms-auto"
                  onClick={clearFilters}
                >
                  <BsX size={20} /> Clear all
                </Button>
              )}
            </div>

            <Row className="g-3">
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="small text-muted">Search</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="IP address, location..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <Button
                        variant="outline-secondary"
                        onClick={() => setSearchTerm('')}
                      >
                        <BsX />
                      </Button>
                    )}
                  </InputGroup>
                </Form.Group>
              </Col>

              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="small text-muted">Device Type</Form.Label>
                  <Form.Select
                    value={deviceFilter}
                    onChange={(e) => setDeviceFilter(e.target.value)}
                  >
                    <option value="all">All Devices</option>
                    <option value="web">Web</option>
                    <option value="mobile_android">Mobile (Android)</option>
                    <option value="mobile_ios">Mobile (iOS)</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="small text-muted">Status</Form.Label>
                  <Form.Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="success">Success</option>
                    <option value="failed">Failed</option>
                    <option value="blocked">Blocked</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Main Content */}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          {isLoading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="text-muted mt-2">Loading login history...</p>
            </div>
          )}

          {isError && (
            <Alert variant="danger">
              Failed to load login history. Please try again later.
            </Alert>
          )}

          {history && history.length === 0 && (
            <div className="text-center py-5 text-muted">
              <BsClockHistory size={48} className="mb-3 opacity-50" />
              <p>No login history available.</p>
              <small>Your login activity will appear here.</small>
            </div>
          )}

          {history && history.length > 0 && filteredHistory.length === 0 && (
            <div className="text-center py-5 text-muted">
              <BsFilter size={48} className="mb-3 opacity-50" />
              <p>No results match your filters.</p>
              <Button variant="link" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          )}

          {filteredHistory.length > 0 && (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: '20%' }}>Date & Time</th>
                    <th style={{ width: '15%' }}>Device</th>
                    <th style={{ width: '15%' }}>IP Address</th>
                    <th style={{ width: '20%' }}>Location</th>
                    <th style={{ width: '20%' }}>User Agent</th>
                    <th style={{ width: '10%' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((entry: LoginHistoryEntry, index: number) => (
                    <tr key={index}>
                      <td>
                        <div className="fw-semibold">
                          {new Date(entry.loginTime).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                        <small className="text-muted">
                          {new Date(entry.loginTime).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </small>
                      </td>
                      <td>
                        <Badge
                          bg={getDeviceBadgeColor(entry.deviceType)}
                          className="text-capitalize d-inline-flex align-items-center"
                        >
                          {getDeviceIcon(entry.deviceType)}
                          {entry.deviceType?.replace('_', ' ') || 'Unknown'}
                        </Badge>
                      </td>
                      <td>
                        <code className="text-muted small">
                          {entry.ipAddress || '—'}
                        </code>
                      </td>
                      <td>
                        <span className="text-muted">
                          {entry.location || '—'}
                        </span>
                      </td>
                      <td>
                        <small
                          className="text-muted text-truncate d-inline-block"
                          style={{ maxWidth: '200px' }}
                          title={entry.userAgent || ''}
                        >
                          {entry.userAgent || '—'}
                        </small>
                      </td>
                      <td>
                        {entry.status?.toLowerCase() === 'success' ? (
                          <span className="text-success d-flex align-items-center gap-1 fw-semibold">
                            <BsCheckCircleFill size={14} /> Success
                          </span>
                        ) : (
                          <span className="text-danger d-flex align-items-center gap-1 fw-semibold">
                            <BsXCircleFill size={14} /> {entry.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Summary Info */}
      {filteredHistory.length > 0 && (
        <div className="mt-3 text-center">
          <small className="text-muted">
            Showing {filteredHistory.length} login {filteredHistory.length === 1 ? 'record' : 'records'}
          </small>
        </div>
      )}
    </Container>
  );
}
