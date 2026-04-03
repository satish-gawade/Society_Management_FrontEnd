import { useState } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import { BsPlus, BsQrCode, BsClock, BsCheckCircle, BsXCircle, BsEye } from 'react-icons/bs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { visitorService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import PreApprovalForm from '@/components/visitors/PreApprovalForm';
import QRCodeDisplay from '@/components/visitors/QRCodeDisplay';
import type { VisitorPreApproval } from '../../../api-types';

const ResidentVisitorPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedPreApprovalId, setSelectedPreApprovalId] = useState('');

  // Get user's primary unit ID
  // In production, this should come from user's unit memberships
  const userUnitId = user?.userId ? `unit-${user.userId}` : '';

  // Query: Get pre-approvals
  const { data: preApprovals, isLoading } = useQuery({
    queryKey: ['visitor-pre-approvals', userUnitId],
    queryFn: () => visitorService.getPreApprovals({ unitId: userUnitId }),
    enabled: !!userUnitId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Mutation: Cancel pre-approval
  const cancelMutation = useMutation({
    mutationFn: visitorService.cancelPreApproval,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitor-pre-approvals'] });
      toast.success('Pre-approval cancelled successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to cancel pre-approval');
    },
  });

  const handleCreateSuccess = (preApprovalId: string) => {
    setSelectedPreApprovalId(preApprovalId);
    setShowQRModal(true);
  };

  const handleViewQR = (preApprovalId: string) => {
    setSelectedPreApprovalId(preApprovalId);
    setShowQRModal(true);
  };

  const handleCancel = (preApprovalId: string, visitorName: string) => {
    if (window.confirm(`Cancel pre-approval for ${visitorName}?`)) {
      cancelMutation.mutate(preApprovalId);
    }
  };

  const getStatusBadge = (preApproval: VisitorPreApproval) => {
    const now = new Date();
    const expiresAt = new Date(preApproval.expiresAt);
    const isExpired = expiresAt < now;

    if (isExpired) {
      return <Badge bg="danger">Expired</Badge>;
    }

    const variants: { [key: string]: string } = {
      Active: 'success',
      Used: 'secondary',
      Cancelled: 'warning',
    };

    return <Badge bg={variants[preApproval.status] || 'secondary'}>{preApproval.status}</Badge>;
  };

  // Separate active and past pre-approvals
  const activePreApprovals = preApprovals?.filter((pa) => {
    const isExpired = new Date(pa.expiresAt) < new Date();
    return !isExpired && pa.status === 'Active';
  }) || [];

  const pastPreApprovals = preApprovals?.filter((pa) => {
    const isExpired = new Date(pa.expiresAt) < new Date();
    return isExpired || pa.status !== 'Active';
  }) || [];

  if (!userUnitId) {
    return (
      <Container fluid className="py-4">
        <Alert variant="warning">
          No unit information found. Please contact your society admin.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>Visitor Pre-Approvals</h2>
          <p className="text-muted">Pre-approve guests and generate QR codes for quick entry</p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <BsPlus size={20} />
            Create Pre-Approval
          </Button>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="border-success">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">Active</div>
                  <h3 className="mb-0">{activePreApprovals.length}</h3>
                </div>
                <BsCheckCircle size={32} className="text-success" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-secondary">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">Past/Expired</div>
                  <h3 className="mb-0">{pastPreApprovals.length}</h3>
                </div>
                <BsClock size={32} className="text-secondary" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-info">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">Total</div>
                  <h3 className="mb-0">{preApprovals?.length || 0}</h3>
                </div>
                <BsQrCode size={32} className="text-info" />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Active Pre-Approvals */}
      <Card className="mb-4">
        <Card.Header className="bg-success text-white">
          <h5 className="mb-0">
            <BsCheckCircle className="me-2" />
            Active Pre-Approvals
          </h5>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="text-muted mt-3">Loading pre-approvals...</p>
            </div>
          ) : activePreApprovals.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <BsQrCode className="fs-1 mb-3 opacity-50" />
              <p>No active pre-approvals</p>
              <Button variant="primary" size="sm" onClick={() => setShowCreateModal(true)}>
                Create Your First Pre-Approval
              </Button>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Visitor Name</th>
                    <th>Mobile</th>
                    <th>Purpose</th>
                    <th>Expected Date</th>
                    <th>Time</th>
                    <th>Valid Until</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activePreApprovals.map((preApproval) => (
                    <tr key={preApproval.preApprovalId}>
                      <td>
                        <strong>{preApproval.visitorName}</strong>
                        {preApproval.numberOfVisitors > 1 && (
                          <Badge bg="info" className="ms-2">
                            +{preApproval.numberOfVisitors - 1} more
                          </Badge>
                        )}
                      </td>
                      <td>{preApproval.visitorMobile}</td>
                      <td>{preApproval.purpose}</td>
                      <td>
                        {new Date(preApproval.expectedDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td>
                        {preApproval.expectedTimeFrom || '-'}
                        {preApproval.expectedTimeTo && ` - ${preApproval.expectedTimeTo}`}
                      </td>
                      <td className="small">
                        {new Date(preApproval.expiresAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td>{getStatusBadge(preApproval)}</td>
                      <td className="text-center">
                        <Button
                          variant="success"
                          size="sm"
                          className="me-2"
                          onClick={() => handleViewQR(preApproval.preApprovalId)}
                          title="View QR Code"
                        >
                          <BsQrCode />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() =>
                            handleCancel(preApproval.preApprovalId, preApproval.visitorName)
                          }
                          disabled={cancelMutation.isPending}
                          title="Cancel Pre-Approval"
                        >
                          <BsXCircle />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Past Pre-Approvals */}
      {pastPreApprovals.length > 0 && (
        <Card>
          <Card.Header className="bg-light">
            <h5 className="mb-0">
              <BsClock className="me-2" />
              Past Pre-Approvals
            </h5>
          </Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <Table hover size="sm" className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Visitor Name</th>
                    <th>Mobile</th>
                    <th>Expected Date</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pastPreApprovals.slice(0, 10).map((preApproval) => (
                    <tr key={preApproval.preApprovalId}>
                      <td>{preApproval.visitorName}</td>
                      <td>{preApproval.visitorMobile}</td>
                      <td>
                        {new Date(preApproval.expectedDate).toLocaleDateString('en-IN')}
                      </td>
                      <td>{getStatusBadge(preApproval)}</td>
                      <td className="text-center">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => handleViewQR(preApproval.preApprovalId)}
                          title="View Details"
                        >
                          <BsEye />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Create Pre-Approval Modal */}
      <PreApprovalForm
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        unitId={userUnitId}
        onSuccess={handleCreateSuccess}
      />

      {/* QR Code Display Modal */}
      {selectedPreApprovalId && (
        <QRCodeDisplay
          show={showQRModal}
          onHide={() => {
            setShowQRModal(false);
            setSelectedPreApprovalId('');
          }}
          preApprovalId={selectedPreApprovalId}
        />
      )}
    </Container>
  );
};

export default ResidentVisitorPage;
