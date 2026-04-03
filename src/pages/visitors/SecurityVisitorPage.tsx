import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Badge,
  Spinner,
  Alert,
  Form,
  InputGroup,
} from 'react-bootstrap';
import {
  BsQrCodeScan,
  BsPersonPlus,
  BsBoxArrowRight,
  BsWifi,
  BsWifiOff,
  BsCloudUpload,
  BsSearch,
} from 'react-icons/bs';
import { toast } from 'react-toastify';
import { visitorService } from '@/services';
import QRScanner from '@/components/visitors/QRScanner';
import VisitorEntryForm from '@/components/visitors/VisitorEntryForm';
import { offlineQueueManager } from '@/utils/offlineQueueManager';
import type { Visitor, QRValidationResponse } from '../../../api-types';

const SecurityVisitorPage = () => {
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [searchTerm, setSearchTerm] = useState('');
  const [queueStats, setQueueStats] = useState(offlineQueueManager.getQueueStats());
  const [isSyncing, setIsSyncing] = useState(false);

  // Query: Get today's visitors
  const {
    data: visitorsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['visitors', 'today'],
    queryFn: () =>
      visitorService.getVisitors({
        date: new Date().toISOString().split('T')[0],
        page: 1,
        limit: 100,
      }),
    refetchInterval: 30000, // Refresh every 30s
    enabled: isOnline,
  });

  // Mutation: Validate QR code
  const validateQRMutation = useMutation({
    mutationFn: visitorService.validateQRCode,
    onSuccess: (response: QRValidationResponse) => {
      if (response.isValid && response.allowEntry) {
        if (response.preApproval) {
          // Pre-approved visitor - show entry form with prefilled data
          setShowEntryForm(true);
          toast.success(`Pre-approved visitor: ${response.preApproval.visitorName}`);
        } else if (response.visitor) {
          toast.success('Visitor validated successfully!');
          refetch();
        }
      } else {
        toast.error(response.message || 'QR code validation failed');
      }
    },
    onError: (error: any) => {
      if (!navigator.onLine) {
        toast.warning('Offline mode: QR validation will sync when online');
      } else {
        toast.error(error.response?.data?.message || 'Failed to validate QR code');
      }
    },
  });

  // Mutation: Check-out visitor
  const checkOutMutation = useMutation({
    mutationFn: visitorService.checkOutVisitor,
    onSuccess: () => {
      toast.success('Visitor checked out successfully!');
      refetch();
    },
    onError: (error: any) => {
      if (!navigator.onLine) {
        toast.info('Offline mode: Check-out added to sync queue');
      } else {
        toast.error(error.response?.data?.message || 'Failed to check out visitor');
      }
    },
  });

  // Setup network listeners
  useEffect(() => {
    const cleanup = offlineQueueManager.setupNetworkListeners(
      () => {
        setIsOnline(true);
        toast.info('Back online! Syncing pending entries...');
        syncOfflineQueue();
        refetch();
      },
      () => {
        setIsOnline(false);
        toast.warning('You are offline. Entries will be queued for sync.');
      }
    );

    return cleanup;
  }, []);

  // Update queue stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setQueueStats(offlineQueueManager.getQueueStats());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Sync offline queue
  const syncOfflineQueue = async () => {
    if (!navigator.onLine || isSyncing) return;

    const pendingItems = offlineQueueManager.getPendingItems();
    if (pendingItems.length === 0) return;

    setIsSyncing(true);
    let successCount = 0;
    let failCount = 0;

    for (const item of pendingItems) {
      try {
        offlineQueueManager.markAsSyncing(item.queueId);

        if (item.action === 'CHECK_IN') {
          await visitorService.registerVisitor(item.data as any);
        } else if (item.action === 'CHECK_OUT') {
          await visitorService.checkOutVisitor(item.data as any);
        } else if (item.action === 'QR_SCAN') {
          await visitorService.validateQRCode(item.data as any);
        }

        offlineQueueManager.markAsCompleted(item.queueId);
        successCount++;
      } catch (error: any) {
        console.error('Sync failed for item:', item.queueId, error);
        offlineQueueManager.markAsFailed(item.queueId, error.message);
        failCount++;
      }
    }

    setIsSyncing(false);
    setQueueStats(offlineQueueManager.getQueueStats());

    if (successCount > 0) {
      toast.success(`Synced ${successCount} offline entries`);
      refetch();
    }

    if (failCount > 0) {
      toast.error(`Failed to sync ${failCount} entries. Will retry.`);
    }
  };

  const handleQRScan = (qrCode: string) => {
    if (!navigator.onLine) {
      offlineQueueManager.addToQueue({
        action: 'QR_SCAN',
        data: { qrCode },
        timestamp: new Date().toISOString(),
      });
      toast.info('Offline mode: QR scan queued for sync');
    } else {
      validateQRMutation.mutate({ qrCode });
    }
  };

  const handleCheckOut = (visitorId: string) => {
    if (window.confirm('Mark this visitor as checked out?')) {
      checkOutMutation.mutate({ visitorId });
    }
  };

  const filteredVisitors = visitorsData?.visitors.filter(
    (visitor: Visitor) =>
      visitor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visitor.mobile.includes(searchTerm) ||
      visitor.passNumber.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>Security - Visitor Management</h2>
          <p className="text-muted">Scan QR codes or register walk-in visitors</p>
        </Col>
        <Col xs="auto">
          <div className="d-flex align-items-center gap-2">
            {isOnline ? (
              <Badge bg="success" className="d-flex align-items-center gap-1 py-2 px-3">
                <BsWifi />
                Online
              </Badge>
            ) : (
              <Badge bg="warning" text="dark" className="d-flex align-items-center gap-1 py-2 px-3">
                <BsWifiOff />
                Offline
              </Badge>
            )}
          </div>
        </Col>
      </Row>

      {/* Action Buttons */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="h-100 border-primary" style={{ cursor: 'pointer' }} onClick={() => setShowQRScanner(true)}>
            <Card.Body className="text-center py-4">
              <BsQrCodeScan size={48} className="text-primary mb-3" />
              <h5>Scan QR Code</h5>
              <p className="text-muted mb-0">For pre-approved visitors</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="h-100 border-success" style={{ cursor: 'pointer' }} onClick={() => setShowEntryForm(true)}>
            <Card.Body className="text-center py-4">
              <BsPersonPlus size={48} className="text-success mb-3" />
              <h5>Manual Entry</h5>
              <p className="text-muted mb-0">Register walk-in visitors</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Offline Queue Status */}
      {(queueStats.pending > 0 || queueStats.failed > 0) && (
        <Alert variant="info" className="d-flex justify-content-between align-items-center">
          <div>
            <strong>Offline Queue:</strong> {queueStats.pending} pending, {queueStats.failed} failed
          </div>
          {isOnline && !isSyncing && (
            <Button
              variant="primary"
              size="sm"
              onClick={syncOfflineQueue}
              className="d-flex align-items-center gap-2"
            >
              <BsCloudUpload />
              Sync Now
            </Button>
          )}
          {isSyncing && (
            <div className="d-flex align-items-center gap-2">
              <Spinner animation="border" size="sm" />
              <span>Syncing...</span>
            </div>
          )}
        </Alert>
      )}

      {/* Summary Cards */}
      {visitorsData && (
        <Row className="mb-4">
          <Col md={4}>
            <Card className="border-start border-4 border-info">
              <Card.Body>
                <div className="text-muted small">Checked In Today</div>
                <h3 className="mb-0">{visitorsData.summary.totalCheckedIn}</h3>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="border-start border-4 border-success">
              <Card.Body>
                <div className="text-muted small">Currently Inside</div>
                <h3 className="mb-0 text-success">{visitorsData.summary.currentlyInside}</h3>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="border-start border-4 border-secondary">
              <Card.Body>
                <div className="text-muted small">Checked Out</div>
                <h3 className="mb-0">{visitorsData.summary.totalCheckedOut}</h3>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Search */}
      <Card className="mb-3">
        <Card.Body>
          <Form.Group>
            <InputGroup>
              <InputGroup.Text>
                <BsSearch />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by name, mobile, or pass number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Visitors Table */}
      <Card>
        <Card.Body>
          {isLoading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading visitors...</p>
            </div>
          )}

          {error && isOnline && (
            <Alert variant="danger">
              <strong>Error:</strong> {error instanceof Error ? error.message : 'Failed to load visitors'}
            </Alert>
          )}

          {!isLoading && !error && filteredVisitors.length === 0 && (
            <div className="text-center py-5 text-muted">
              <p>No visitors found for today</p>
            </div>
          )}

          {!isLoading && !error && filteredVisitors.length > 0 && (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Pass #</th>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Unit</th>
                    <th>Purpose</th>
                    <th>Entry Time</th>
                    <th>Exit Time</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVisitors.map((visitor: Visitor) => (
                    <tr key={visitor.visitorId}>
                      <td>
                        <code className="text-primary">{visitor.passNumber}</code>
                      </td>
                      <td>
                        <div className="fw-semibold">{visitor.name}</div>
                        {visitor.companyName && (
                          <small className="text-muted">{visitor.companyName}</small>
                        )}
                      </td>
                      <td>{visitor.mobile}</td>
                      <td>
                        <Badge bg="secondary">{visitor.unitId}</Badge>
                      </td>
                      <td>
                        <small>{visitor.purpose}</small>
                      </td>
                      <td>{new Date(visitor.entryTime).toLocaleTimeString('en-IN')}</td>
                      <td>
                        {visitor.exitTime
                          ? new Date(visitor.exitTime).toLocaleTimeString('en-IN')
                          : '-'}
                      </td>
                      <td>
                        <Badge
                          bg={
                            visitor.status === 'CheckedIn'
                              ? 'success'
                              : visitor.status === 'CheckedOut'
                              ? 'secondary'
                              : 'danger'
                          }
                        >
                          {visitor.status}
                        </Badge>
                      </td>
                      <td className="text-center">
                        {visitor.status === 'CheckedIn' && (
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => handleCheckOut(visitor.visitorId)}
                            disabled={checkOutMutation.isPending}
                            title="Check Out"
                          >
                            <BsBoxArrowRight />
                          </Button>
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

      {/* QR Scanner Modal */}
      <QRScanner
        show={showQRScanner}
        onHide={() => setShowQRScanner(false)}
        onScanSuccess={handleQRScan}
      />

      {/* Visitor Entry Form Modal */}
      <VisitorEntryForm
        show={showEntryForm}
        onHide={() => setShowEntryForm(false)}
      />
    </Container>
  );
};

export default SecurityVisitorPage;
