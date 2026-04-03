import { Table, Badge, Form, Row, Col, Button, Pagination, Spinner } from 'react-bootstrap';
import { BsEye } from 'react-icons/bs';
import type { Complaint } from '../../../api-types';

interface ComplaintListProps {
  complaints: Complaint[];
  loading?: boolean;
  onViewDetails: (complaint: Complaint) => void;
  // Filters
  statusFilter: string;
  urgencyFilter: string;
  categoryFilter: string;
  searchQuery: string;
  onStatusFilterChange: (status: string) => void;
  onUrgencyFilterChange: (urgency: string) => void;
  onCategoryFilterChange: (category: string) => void;
  onSearchChange: (query: string) => void;
  // Pagination
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  // Categories for dropdown
  categories: Array<{ categoryId: string; name: string }>;
}

const ComplaintList = ({
  complaints,
  loading = false,
  onViewDetails,
  statusFilter,
  urgencyFilter,
  categoryFilter,
  searchQuery,
  onStatusFilterChange,
  onUrgencyFilterChange,
  onCategoryFilterChange,
  onSearchChange,
  currentPage,
  totalPages,
  onPageChange,
  categories,
}: ComplaintListProps) => {
  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: string } = {
      Open: 'primary',
      InProgress: 'info',
      OnHold: 'warning',
      Resolved: 'success',
      Closed: 'secondary',
      Reopened: 'danger',
    };
    return variants[status] || 'secondary';
  };

  const getUrgencyBadge = (urgency: string) => {
    const variants: { [key: string]: string } = {
      Low: 'secondary',
      Medium: 'info',
      High: 'warning',
      Critical: 'danger',
    };
    return variants[urgency] || 'secondary';
  };

  return (
    <>
      {/* Filters */}
      <Row className="mb-3">
        <Col md={3}>
          <Form.Control
            type="text"
            placeholder="Search by subject or number..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </Col>
        <Col md={2}>
          <Form.Select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="InProgress">In Progress</option>
            <option value="OnHold">On Hold</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
            <option value="Reopened">Reopened</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select
            value={urgencyFilter}
            onChange={(e) => onUrgencyFilterChange(e.target.value)}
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
            onChange={(e) => onCategoryFilterChange(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3} className="text-end">
          {(statusFilter || urgencyFilter || categoryFilter || searchQuery) && (
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => {
                onStatusFilterChange('');
                onUrgencyFilterChange('');
                onCategoryFilterChange('');
                onSearchChange('');
              }}
            >
              Clear Filters
            </Button>
          )}
        </Col>
      </Row>

      {/* Table */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="text-muted mt-2">Loading complaints...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No complaints found</p>
        </div>
      ) : (
        <>
          <Table responsive hover>
            <thead className="table-light">
              <tr>
                <th style={{ width: '150px' }}>Complaint #</th>
                <th>Subject</th>
                <th style={{ width: '150px' }}>Category</th>
                <th style={{ width: '100px' }}>Urgency</th>
                <th style={{ width: '120px' }}>Status</th>
                <th style={{ width: '150px' }}>Raised On</th>
                <th style={{ width: '80px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.complaintId}>
                  <td>
                    <code className="text-primary">{complaint.complaintNumber}</code>
                  </td>
                  <td>
                    <div className="fw-semibold">{complaint.subject}</div>
                    {complaint.slaBreached && (
                      <Badge bg="danger" className="mt-1">SLA Breached</Badge>
                    )}
                    {complaint.isEscalated && (
                      <Badge bg="warning" text="dark" className="mt-1 ms-1">Escalated</Badge>
                    )}
                  </td>
                  <td>{complaint.category?.name || 'N/A'}</td>
                  <td>
                    <Badge bg={getUrgencyBadge(complaint.urgency)}>
                      {complaint.urgency}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={getStatusBadge(complaint.status)}>
                      {complaint.status}
                    </Badge>
                  </td>
                  <td>
                    <div>{new Date(complaint.raisedAt).toLocaleDateString('en-IN')}</div>
                    <small className="text-muted">
                      {new Date(complaint.raisedAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </small>
                  </td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => onViewDetails(complaint)}
                      title="View Details"
                    >
                      <BsEye />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center">
              <Pagination>
                <Pagination.First
                  onClick={() => onPageChange(1)}
                  disabled={currentPage === 1}
                />
                <Pagination.Prev
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                />

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Pagination.Item
                      key={pageNum}
                      active={pageNum === currentPage}
                      onClick={() => onPageChange(pageNum)}
                    >
                      {pageNum}
                    </Pagination.Item>
                  );
                })}

                <Pagination.Next
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                />
                <Pagination.Last
                  onClick={() => onPageChange(totalPages)}
                  disabled={currentPage === totalPages}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default ComplaintList;
