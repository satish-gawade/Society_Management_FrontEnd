import { useState } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Button,
  Form,
  InputGroup,
  Pagination,
} from 'react-bootstrap';
import {
  BsPlus,
  BsSearch,
  BsEye,
  BsBarChart,
  BsPencil,
  BsTrash,
  BsClock,
  BsCheckCircle,
} from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { messagingService } from '@/services';

const MESSAGE_CATEGORIES = [
  'GeneralAnnouncement',
  'MaintenanceAlert',
  'BillingNotice',
  'SecurityUpdate',
  'EventAnnouncement',
  'EmergencyAlert',
  'PolicyUpdate',
  'FacilityBooking',
];

const MessagingPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch messages
  const { data: messagesData, isLoading } = useQuery({
    queryKey: ['messages', currentPage, statusFilter, categoryFilter, priorityFilter],
    queryFn: () =>
      messagingService.getMessages({
        page: currentPage,
        limit: 20,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        priority: priorityFilter || undefined,
      }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Delete message mutation
  const deleteMutation = useMutation({
    mutationFn: (messageId: string) => messagingService.deleteMessage(messageId),
    onSuccess: () => {
      toast.success('Message deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete message: ${error.message}`);
    },
  });

  // Cancel scheduled message mutation
  const cancelMutation = useMutation({
    mutationFn: (messageId: string) => messagingService.cancelScheduledMessage(messageId),
    onSuccess: () => {
      toast.success('Scheduled message cancelled');
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to cancel message: ${error.message}`);
    },
  });

  const handleDelete = (messageId: string) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      deleteMutation.mutate(messageId);
    }
  };

  const handleCancelScheduled = (messageId: string) => {
    if (window.confirm('Are you sure you want to cancel this scheduled message?')) {
      cancelMutation.mutate(messageId);
    }
  };

  const messages = messagesData?.messages || [];
  const pagination = messagesData?.pagination;

  // Filter messages by search query (client-side)
  const filteredMessages = searchQuery
    ? messages.filter(
        (m) =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.messageNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  const PRIORITY_COLORS = {
    Low: 'secondary',
    Normal: 'info',
    High: 'warning',
    Urgent: 'danger',
  };

  const STATUS_COLORS = {
    Draft: 'secondary',
    Scheduled: 'info',
    Sending: 'warning',
    Sent: 'success',
    Failed: 'danger',
  };

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>Targeted Messaging</h2>
              <p className="text-muted">Send multi-channel messages to residents with delivery tracking</p>
            </div>
            <Button variant="primary" size="lg" onClick={() => navigate('/messaging/compose')}>
              <BsPlus className="fs-4" />
              Compose Message
            </Button>
          </div>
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
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={2}>
          <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Sending">Sending</option>
            <option value="Sent">Sent</option>
            <option value="Failed">Failed</option>
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            {MESSAGE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/([A-Z])/g, ' $1').trim()}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Normal">Normal</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </Form.Select>
        </Col>
      </Row>

      {/* Messages Table */}
      <Card>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">Loading messages...</div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <div className="mb-3">No messages found</div>
              <Button variant="primary" onClick={() => navigate('/messaging/compose')}>
                <BsPlus className="me-1" />
                Create Your First Message
              </Button>
            </div>
          ) : (
            <>
              <Table hover responsive>
                <thead>
                  <tr>
                    <th>Message #</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Recipients</th>
                    <th>Channels</th>
                    <th>Scheduled/Sent</th>
                    <th>Ack</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMessages.map((message) => (
                    <tr key={message.messageId}>
                      <td className="text-nowrap">
                        <small className="text-muted">{message.messageNumber}</small>
                      </td>
                      <td>
                        <div className="fw-semibold">{message.title}</div>
                        <small className="text-muted">
                          {message.content.substring(0, 60)}
                          {message.content.length > 60 ? '...' : ''}
                        </small>
                      </td>
                      <td>
                        <small>{message.category.replace(/([A-Z])/g, ' $1').trim()}</small>
                      </td>
                      <td>
                        <Badge bg={PRIORITY_COLORS[message.priority]}>{message.priority}</Badge>
                      </td>
                      <td>
                        <Badge bg={STATUS_COLORS[message.status]}>{message.status}</Badge>
                      </td>
                      <td className="text-center">
                        <div className="fw-semibold">{message.totalRecipients}</div>
                        <small className="text-muted">{message.targetType}</small>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          {message.sendPush && <Badge bg="primary" pill>Push</Badge>}
                          {message.sendSms && <Badge bg="success" pill>SMS</Badge>}
                          {message.sendEmail && <Badge bg="info" pill>Email</Badge>}
                        </div>
                      </td>
                      <td>
                        <div className="small">
                          {message.status === 'Scheduled' && message.scheduledAt ? (
                            <>
                              <BsClock className="me-1 text-info" />
                              {new Date(message.scheduledAt).toLocaleDateString()}
                            </>
                          ) : message.sentAt ? (
                            new Date(message.sentAt).toLocaleDateString()
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </div>
                      </td>
                      <td className="text-center">
                        {message.requiresAck ? (
                          <div>
                            <BsCheckCircle className="text-success me-1" />
                            <small>
                              {message.ackCount}/{message.totalRecipients}
                            </small>
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          {message.status === 'Sent' && (
                            <Button
                              size="sm"
                              variant="outline-primary"
                              onClick={() => navigate(`/messaging/${message.messageId}/analytics`)}
                              title="View Analytics"
                            >
                              <BsBarChart />
                            </Button>
                          )}
                          {message.status === 'Draft' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline-secondary"
                                onClick={() => navigate(`/messaging/${message.messageId}/edit`)}
                                title="Edit"
                              >
                                <BsPencil />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleDelete(message.messageId)}
                                title="Delete"
                                disabled={deleteMutation.isPending}
                              >
                                <BsTrash />
                              </Button>
                            </>
                          )}
                          {message.status === 'Scheduled' && (
                            <Button
                              size="sm"
                              variant="outline-warning"
                              onClick={() => handleCancelScheduled(message.messageId)}
                              title="Cancel Schedule"
                              disabled={cancelMutation.isPending}
                            >
                              Cancel
                            </Button>
                          )}
                          {(message.status === 'Draft' || message.status === 'Scheduled') && (
                            <Button
                              size="sm"
                              variant="outline-info"
                              onClick={() => navigate(`/messaging/${message.messageId}`)}
                              title="View Details"
                            >
                              <BsEye />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                  <Pagination>
                    <Pagination.First
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    />
                    <Pagination.Prev
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    />
                    {[...Array(pagination.totalPages)].map((_, i) => {
                      const page = i + 1;
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === pagination.totalPages ||
                        (page >= currentPage - 2 && page <= currentPage + 2)
                      ) {
                        return (
                          <Pagination.Item
                            key={page}
                            active={page === currentPage}
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </Pagination.Item>
                        );
                      } else if (page === currentPage - 3 || page === currentPage + 3) {
                        return <Pagination.Ellipsis key={page} disabled />;
                      }
                      return null;
                    })}
                    <Pagination.Next
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === pagination.totalPages}
                    />
                    <Pagination.Last
                      onClick={() => setCurrentPage(pagination.totalPages)}
                      disabled={currentPage === pagination.totalPages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default MessagingPage;
