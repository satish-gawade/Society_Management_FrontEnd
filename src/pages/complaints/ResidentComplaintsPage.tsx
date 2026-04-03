import { useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { BsPlus, BsExclamationTriangle, BsClock, BsCheckCircle, BsClipboard2Check } from 'react-icons/bs';
import { useQuery } from '@tanstack/react-query';
import { complaintService } from '@/services';
import ComplaintForm from '@/components/complaints/ComplaintForm';
import ComplaintList from '@/components/complaints/ComplaintList';
import ComplaintDetails from '@/components/complaints/ComplaintDetails';
import type { Complaint } from '../../../api-types';

const ResidentComplaintsPage = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch complaints with filters
  const { data: complaintsData, isLoading: complaintsLoading } = useQuery({
    queryKey: [
      'complaints',
      currentPage,
      statusFilter,
      urgencyFilter,
      categoryFilter,
      searchQuery,
    ],
    queryFn: () =>
      complaintService.getComplaints({
        page: currentPage,
        limit: 10,
        status: statusFilter || undefined,
        urgency: urgencyFilter || undefined,
        categoryId: categoryFilter || undefined,
      }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch categories for filters
  const { data: categories } = useQuery({
    queryKey: ['complaint-categories'],
    queryFn: () => complaintService.getCategories(),
  });

  // Summary statistics
  const summary = complaintsData?.summary || {
    totalOpen: 0,
    totalInProgress: 0,
    totalResolved: 0,
    totalClosed: 0,
  };

  const handleViewDetails = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
  };

  const handleCloseDetails = () => {
    setSelectedComplaint(null);
  };

  const handleComplaintCreated = () => {
    setShowCreateModal(false);
    // Query will auto-refetch due to invalidation in ComplaintForm
  };

  const totalPages = complaintsData?.pagination.totalPages || 1;

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>Complaints &amp; Service Requests</h2>
          <p className="text-muted">Track and manage your complaints</p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <BsPlus size={20} /> Raise Complaint
          </Button>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="border-primary">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">Open</div>
                  <h3 className="mb-0">{summary.totalOpen}</h3>
                </div>
                <BsExclamationTriangle size={32} className="text-primary" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-info">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">In Progress</div>
                  <h3 className="mb-0">{summary.totalInProgress}</h3>
                </div>
                <BsClock size={32} className="text-info" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-success">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">Resolved</div>
                  <h3 className="mb-0">{summary.totalResolved}</h3>
                </div>
                <BsCheckCircle size={32} className="text-success" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-secondary">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small">Closed</div>
                  <h3 className="mb-0">{summary.totalClosed}</h3>
                </div>
                <BsClipboard2Check size={32} className="text-secondary" />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Complaints List */}
      <Card>
        <Card.Header className="bg-light">
          <h5 className="mb-0">All Complaints</h5>
        </Card.Header>
        <Card.Body>
          <ComplaintList
            complaints={complaintsData?.complaints || []}
            loading={complaintsLoading}
            onViewDetails={handleViewDetails}
            statusFilter={statusFilter}
            urgencyFilter={urgencyFilter}
            categoryFilter={categoryFilter}
            searchQuery={searchQuery}
            onStatusFilterChange={setStatusFilter}
            onUrgencyFilterChange={setUrgencyFilter}
            onCategoryFilterChange={setCategoryFilter}
            onSearchChange={setSearchQuery}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            categories={categories || []}
          />
        </Card.Body>
      </Card>

      {/* Create Complaint Modal */}
      <ComplaintForm
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        onSuccess={handleComplaintCreated}
      />

      {/* Complaint Details Modal */}
      <ComplaintDetails
        show={!!selectedComplaint}
        onHide={handleCloseDetails}
        complaint={selectedComplaint}
      />
    </Container>
  );
};

export default ResidentComplaintsPage;
