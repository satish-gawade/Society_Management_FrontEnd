import { useState, useMemo } from 'react';
import { Container, Row, Col, Card, Badge, Button, Form, InputGroup } from 'react-bootstrap';
import {
  BsSearch,
  BsPersonPlus,
  BsExclamationTriangle,
  BsClock,
  BsCheckCircle,
  BsPauseFill,
  BsXCircle,
} from 'react-icons/bs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { complaintService } from '@/services';
import AssignmentModal from '@/components/complaints/AssignmentModal';
import ComplaintDetails from '@/components/complaints/ComplaintDetails';
import type { Complaint } from '../../../api-types';

// Status columns for Kanban board
const STATUS_COLUMNS = [
  { status: 'Open', label: 'Open', icon: <BsExclamationTriangle />, variant: 'danger' },
  { status: 'InProgress', label: 'In Progress', icon: <BsClock />, variant: 'primary' },
  { status: 'OnHold', label: 'On Hold', icon: <BsPauseFill />, variant: 'warning' },
  { status: 'Resolved', label: 'Resolved', icon: <BsCheckCircle />, variant: 'success' },
  { status: 'Closed', label: 'Closed', icon: <BsXCircle />, variant: 'secondary' },
];

const URGENCY_COLORS = {
  Critical: 'danger',
  High: 'warning',
  Medium: 'info',
  Low: 'secondary',
};

const AdminComplaintsPage = () => {
  const queryClient = useQueryClient();
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Filters
  const [urgencyFilter, setUrgencyFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlySLABreach, setShowOnlySLABreach] = useState(false);
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(false);

  // Fetch all complaints (no pagination for Kanban view)
  const { data: complaintsData, isLoading } = useQuery({
    queryKey: [
      'admin-complaints',
      urgencyFilter,
      categoryFilter,
      searchQuery,
    ],
    queryFn: () =>
      complaintService.getComplaints({
        limit: 1000, // Get all for Kanban
        urgency: urgencyFilter || undefined,
        categoryId: categoryFilter || undefined,
      }),
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  // Fetch categories for filters
  const { data: categories } = useQuery({
    queryKey: ['complaint-categories'],
    queryFn: () => complaintService.getCategories(),
  });

  // Mutation to update complaint status
  const statusMutation = useMutation({
    mutationFn: ({ complaintId, status }: { complaintId: string; status: string }) =>
      complaintService.updateComplaintStatus(complaintId, status),
    onSuccess: () => {
      toast.success('Complaint status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-complaints'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });

  // Filter and group complaints by status
  const complaintsByStatus = useMemo(() => {
    const allComplaints = complaintsData?.complaints || [];
    
    // Apply filters
    let filtered = allComplaints;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.complaintNumber.toLowerCase().includes(query) ||
          c.subject.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query)
      );
    }

    if (showOnlySLABreach) {
      filtered = filtered.filter((c) => c.slaBreached);
    }

    if (showUnassignedOnly) {
      filtered = filtered.filter((c) => !c.assignedTo);
    }

    // Group by status
    const grouped: Record<string, Complaint[]> = {};
    STATUS_COLUMNS.forEach((col) => {
      grouped[col.status] = filtered.filter((c) => c.status === col.status);
    });

    return grouped;
  }, [complaintsData, searchQuery, showOnlySLABreach, showUnassignedOnly]);

  const handleAssignClick = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setShowAssignModal(true);
  };

  const handleCardClick = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setShowDetailsModal(true);
  };

  const handleStatusChange = (complaint: Complaint, newStatus: string) => {
    if (complaint.status !== newStatus) {
      statusMutation.mutate({ complaintId: complaint.complaintId, status: newStatus });
    }
  };

  // Calculate summary stats
  const summary = complaintsData?.summary || {
    totalOpen: 0,
    totalInProgress: 0,
    totalResolved: 0,
    totalClosed: 0,
  };

  const totalSLABreached = complaintsData?.complaints?.filter((c) => c.slaBreached).length || 0;
  const totalUnassigned = complaintsData?.complaints?.filter((c) => !c.assignedTo).length || 0;

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>Complaint Management Board</h2>
          <p className="text-muted">Kanban view with assignment and SLA tracking</p>
        </Col>
      </Row>

      {/* Summary Stats */}
      <Row className="mb-4">
        <Col md={2}>
          <Card className="text-center">
            <Card.Body>
              <div className="text-danger fs-3 fw-bold">{summary.totalOpen}</div>
              <div className="small text-muted">Open</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center">
            <Card.Body>
              <div className="text-primary fs-3 fw-bold">{summary.totalInProgress}</div>
              <div className="small text-muted">In Progress</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center">
            <Card.Body>
              <div className="text-success fs-3 fw-bold">{summary.totalResolved}</div>
              <div className="small text-muted">Resolved</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center border-danger">
            <Card.Body>
              <div className="text-danger fs-3 fw-bold">{totalSLABreached}</div>
              <div className="small text-muted">SLA Breached</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center border-warning">
            <Card.Body>
              <div className="text-warning fs-3 fw-bold">{totalUnassigned}</div>
              <div className="small text-muted">Unassigned</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="text-center">
            <Card.Body>
              <div className="text-secondary fs-3 fw-bold">{summary.totalClosed}</div>
              <div className="small text-muted">Closed</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Row className="mb-4">
        <Col md={4}>
          <InputGroup>
            <InputGroup.Text>
              <BsSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search by complaint #, subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={2}>
          <Form.Select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
          >
            <option value="">All Urgencies</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories?.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Check
            type="checkbox"
            label="SLA Breached Only"
            checked={showOnlySLABreach}
            onChange={(e) => setShowOnlySLABreach(e.target.checked)}
          />
        </Col>
        <Col md={2}>
          <Form.Check
            type="checkbox"
            label="Unassigned Only"
            checked={showUnassignedOnly}
            onChange={(e) => setShowUnassignedOnly(e.target.checked)}
          />
        </Col>
      </Row>

      {/* Kanban Board */}
      <div className="d-flex gap-3 overflow-auto pb-3" style={{ minHeight: '500px' }}>
        {STATUS_COLUMNS.map((column) => {
          const complaints = complaintsByStatus[column.status] || [];
          
          return (
            <div
              key={column.status}
              className="flex-shrink-0"
              style={{ width: '300px' }}
            >
              {/* Column Header */}
              <Card className="mb-2">
                <Card.Body className="p-2">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <span className={`fs-5 text-${column.variant}`}>{column.icon}</span>
                      <span className="fw-semibold">{column.label}</span>
                    </div>
                    <Badge bg={column.variant}>{complaints.length}</Badge>
                  </div>
                </Card.Body>
              </Card>

              {/* Complaint Cards */}
              <div
                className="d-flex flex-column gap-2"
                style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}
              >
                {isLoading ? (
                  <Card>
                    <Card.Body className="text-center text-muted">Loading...</Card.Body>
                  </Card>
                ) : complaints.length === 0 ? (
                  <Card className="border-dashed">
                    <Card.Body className="text-center text-muted small">
                      No complaints
                    </Card.Body>
                  </Card>
                ) : (
                  complaints.map((complaint) => (
                    <Card
                      key={complaint.complaintId}
                      className={`complaint-card ${complaint.slaBreached ? 'border-danger border-2' : ''} ${!complaint.assignedTo ? 'border-warning' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <Card.Body className="p-3" onClick={() => handleCardClick(complaint)}>
                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <small className="text-muted fw-semibold">
                            {complaint.complaintNumber}
                          </small>
                          <Badge bg={URGENCY_COLORS[complaint.urgency]}>
                            {complaint.urgency}
                          </Badge>
                        </div>

                        {/* Subject */}
                        <div className="fw-semibold mb-2" style={{ fontSize: '0.9rem' }}>
                          {complaint.subject}
                        </div>

                        {/* Category */}
                        {complaint.category && (
                          <Badge bg="light" text="dark" className="mb-2">
                            {complaint.category.name}
                          </Badge>
                        )}

                        {/* SLA Warning */}
                        {complaint.slaBreached && (
                          <div className="text-danger small mb-2">
                            <BsExclamationTriangle className="me-1" />
                            SLA Breached
                          </div>
                        )}

                        {/* Assignment */}
                        <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                          {complaint.assignedTo ? (
                            <small className="text-muted">
                              Assigned to: {complaint.assignedTo}
                            </small>
                          ) : (
                            <small className="text-warning fw-semibold">Unassigned</small>
                          )}
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAssignClick(complaint);
                            }}
                          >
                            <BsPersonPlus />
                          </Button>
                        </div>

                        {/* Status Actions */}
                        {column.status !== 'Closed' && (
                          <div className="mt-2 pt-2 border-top">
                            <Form.Select
                              size="sm"
                              value={complaint.status}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleStatusChange(complaint, e.target.value);
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <option value="Open">Open</option>
                              <option value="InProgress">In Progress</option>
                              <option value="OnHold">On Hold</option>
                              <option value="Resolved">Resolved</option>
                              <option value="Closed">Closed</option>
                            </Form.Select>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <AssignmentModal
        show={showAssignModal}
        complaint={selectedComplaint}
        onHide={() => {
          setShowAssignModal(false);
          setSelectedComplaint(null);
        }}
      />

      <ComplaintDetails
        show={showDetailsModal}
        complaint={selectedComplaint}
        onHide={() => {
          setShowDetailsModal(false);
          setSelectedComplaint(null);
        }}
      />
    </Container>
  );
};

export default AdminComplaintsPage;
