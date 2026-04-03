import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Spinner,
  Alert,
  Form,
  Button,
  InputGroup,
  Modal,
  Pagination,
} from 'react-bootstrap';
import {
  BsSearch,
  BsFilter,
  BsXCircle,
  BsEnvelopeOpen,
  BsEnvelope,
  BsCheckCircle,
  BsClock,
  BsExclamationCircle,
} from 'react-icons/bs';
import { messagingService } from '@/services';
import { toast } from 'react-toastify';
import type { GetMyMessagesParams, MyMessage } from '../../../api-types';

export default function ResidentInboxPage() {
  // Filter State
  const [filters, setFilters] = useState<GetMyMessagesParams>({
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortDirection: 'desc',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<MyMessage | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [ackNote, setAckNote] = useState('');

  const queryClient = useQueryClient();

  // Query: Fetch my messages
  const {
    data: inboxData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['my-messages', filters],
    queryFn: () => messagingService.getMyMessages(filters),
    refetchInterval: 30000, // Refresh every 30s
  });

  // Mutation: Mark as read
  const markAsReadMutation = useMutation({
    mutationFn: (messageId: string) => messagingService.markMessageAsRead({ messageId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-messages'] });
    },
    onError: (error) => {
      console.error('Mark as read error:', error);
      toast.error('Failed to mark message as read');
    },
  });

  // Mutation: Acknowledge message
  const acknowledgeMutation = useMutation({
    mutationFn: (data: { messageId: string; note?: string }) =>
      messagingService.acknowledgeMessage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-messages'] });
      toast.success('Message acknowledged successfully');
      setShowDetailModal(false);
      setSelectedMessage(null);
      setAckNote('');
    },
    onError: (error) => {
      console.error('Acknowledge error:', error);
      toast.error('Failed to acknowledge message');
    },
  });

  // Handle filter change
  const handleFilterChange = (key: keyof GetMyMessagesParams, value: string | number | boolean | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: key !== 'page' ? 1 : prev.page,
    }));
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setFilters({
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortDirection: 'desc',
    });
  };

  // Handle message click
  const handleMessageClick = async (message: MyMessage) => {
    setSelectedMessage(message);
    setShowDetailModal(true);

    // Mark as read if not already read
    if (!message.recipient.pushReadAt) {
      markAsReadMutation.mutate(message.message.messageId);
    }
  };

  // Handle acknowledge
  const handleAcknowledge = () => {
    if (!selectedMessage) return;

    acknowledgeMutation.mutate({
      messageId: selectedMessage.message.messageId,
      note: ackNote || undefined,
    });
  };

  // Get priority badge color
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'danger';
      case 'Medium':
        return 'warning';
      case 'Low':
        return 'info';
      default:
        return 'secondary';
    }
  };

  // Get category badge color
  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'Urgent':
        return 'danger';
      case 'Announcement':
        return 'primary';
      case 'Reminder':
        return 'warning';
      case 'General':
        return 'info';
      default:
        return 'secondary';
    }
  };

  // Pagination
  const totalPages = inboxData?.pagination.totalPages || 0;
  const currentPage = inboxData?.pagination.currentPage || 1;

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    if (startPage > 1) {
      pages.push(
        <Pagination.First key="first" onClick={() => handleFilterChange('page', 1)} />
      );
    }

    if (currentPage > 1) {
      pages.push(
        <Pagination.Prev
          key="prev"
          onClick={() => handleFilterChange('page', currentPage - 1)}
        />
      );
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => handleFilterChange('page', i)}
        >
          {i}
        </Pagination.Item>
      );
    }

    if (currentPage < totalPages) {
      pages.push(
        <Pagination.Next
          key="next"
          onClick={() => handleFilterChange('page', currentPage + 1)}
        />
      );
    }

    if (endPage < totalPages) {
      pages.push(
        <Pagination.Last
          key="last"
          onClick={() => handleFilterChange('page', totalPages)}
        />
      );
    }

    return <Pagination className="mb-0">{pages}</Pagination>;
  };

  return (
    <Container fluid className="py-4">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <h2>Inbox</h2>
          <p className="text-muted">View and manage your messages</p>
        </Col>
        <Col xs="auto">
          <Button
            variant="outline-secondary"
            onClick={() => setShowFilters(!showFilters)}
            className="d-flex align-items-center gap-2"
          >
            <BsFilter />
            {showFilters ? 'Hide' : 'Show'} Filters
          </Button>
        </Col>
      </Row>

      {/* Unread Count Cards */}
      {inboxData && (
        <Row className="mb-4">
          <Col md={6}>
            <Card className="border-start border-4 border-primary">
              <Card.Body>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <div className="text-muted small">Unread Messages</div>
                    <h3 className="mb-0">{inboxData.unreadCount}</h3>
                  </div>
                  <BsEnvelope className="fs-1 text-primary opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="border-start border-4 border-warning">
              <Card.Body>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <div className="text-muted small">Pending Acknowledgment</div>
                    <h3 className="mb-0">{inboxData.unacknowledgedCount}</h3>
                  </div>
                  <BsClock className="fs-1 text-warning opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Filters Card */}
      {showFilters && (
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Status</Form.Label>
                  <Form.Select
                    value={filters.isRead === undefined ? '' : filters.isRead ? 'read' : 'unread'}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleFilterChange('isRead', value === '' ? undefined : value === 'read');
                    }}
                  >
                    <option value="">All Status</option>
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Acknowledgment</Form.Label>
                  <Form.Select
                    value={
                      filters.isAcknowledged === undefined
                        ? ''
                        : filters.isAcknowledged
                          ? 'acknowledged'
                          : 'pending'
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      handleFilterChange(
                        'isAcknowledged',
                        value === '' ? undefined : value === 'acknowledged'
                      );
                    }}
                  >
                    <option value="">All Messages</option>
                    <option value="pending">Pending</option>
                    <option value="acknowledged">Acknowledged</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Category</Form.Label>
                  <Form.Select
                    value={filters.category || ''}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                  >
                    <option value="">All Categories</option>
                    <option value="Urgent">Urgent</option>
                    <option value="Announcement">Announcement</option>
                    <option value="Reminder">Reminder</option>
                    <option value="General">General</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Priority</Form.Label>
                  <Form.Select
                    value={filters.priority || ''}
                    onChange={(e) => handleFilterChange('priority', e.target.value)}
                  >
                    <option value="">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={9}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Search</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <BsSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search message title or content..."
                      value={filters.search || ''}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={3} className="d-flex align-items-end">
                <Button
                  variant="outline-danger"
                  onClick={handleClearFilters}
                  className="w-100"
                >
                  <BsXCircle className="me-2" />
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Messages Table */}
      <Card>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading messages...</p>
            </div>
          ) : error ? (
            <Alert variant="danger">
              <strong>Error loading messages:</strong>{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </Alert>
          ) : !inboxData || inboxData.messages.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <BsEnvelopeOpen className="fs-1 mb-3 opacity-50" />
              <p>No messages found</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <Table hover className="align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '50px' }}></th>
                      <th>Message</th>
                      <th style={{ width: '120px' }}>Category</th>
                      <th style={{ width: '100px' }}>Priority</th>
                      <th style={{ width: '150px' }}>Date</th>
                      <th style={{ width: '120px' }} className="text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inboxData.messages.map((item: MyMessage) => {
                      const isUnread = !item.recipient.pushReadAt;
                      const isAcknowledged = item.recipient.isAcknowledged;
                      const requiresAck = item.message.requiresAck;

                      return (
                        <tr
                          key={item.message.messageId}
                          onClick={() => handleMessageClick(item)}
                          style={{ cursor: 'pointer' }}
                          className={isUnread ? 'table-primary' : ''}
                        >
                          <td className="text-center">
                            {isUnread ? (
                              <BsEnvelope className="text-primary" title="Unread" />
                            ) : (
                              <BsEnvelopeOpen className="text-muted" title="Read" />
                            )}
                          </td>
                          <td>
                            <div className="fw-semibold">{item.message.title}</div>
                            <div className="small text-muted text-truncate" style={{ maxWidth: '400px' }}>
                              {item.message.content}
                            </div>
                          </td>
                          <td>
                            <Badge bg={getCategoryBadge(item.message.category)}>
                              {item.message.category}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={getPriorityBadge(item.message.priority)}>
                              {item.message.priority}
                            </Badge>
                          </td>
                          <td className="small">
                            {new Date(item.message.createdAt).toLocaleString('en-IN')}
                          </td>
                          <td className="text-center">
                            {requiresAck && (
                              isAcknowledged ? (
                                <Badge bg="success" className="d-flex align-items-center gap-1 justify-content-center">
                                  <BsCheckCircle />
                                  Acknowledged
                                </Badge>
                              ) : (
                                <Badge bg="warning" className="d-flex align-items-center gap-1 justify-content-center">
                                  <BsClock />
                                  Pending
                                </Badge>
                              )
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>

              {/* Pagination Footer */}
              <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                <div className="text-muted">
                  Showing {((currentPage - 1) * (filters.limit || 20)) + 1} to{' '}
                  {Math.min(currentPage * (filters.limit || 20), inboxData.pagination.totalRecords)} of{' '}
                  {inboxData.pagination.totalRecords} messages
                </div>
                {renderPagination()}
              </div>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Message Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Message Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMessage ? (
            <div>
              {/* Message Header */}
              <div className="mb-4">
                <h5>{selectedMessage.message.title}</h5>
                <div className="d-flex gap-2 mb-2">
                  <Badge bg={getCategoryBadge(selectedMessage.message.category)}>
                    {selectedMessage.message.category}
                  </Badge>
                  <Badge bg={getPriorityBadge(selectedMessage.message.priority)}>
                    {selectedMessage.message.priority}
                  </Badge>
                  {selectedMessage.recipient.isAcknowledged && (
                    <Badge bg="success" className="d-flex align-items-center gap-1">
                      <BsCheckCircle />
                      Acknowledged
                    </Badge>
                  )}
                </div>
                <div className="text-muted small">
                  {new Date(selectedMessage.message.createdAt).toLocaleString('en-IN')}
                </div>
              </div>

              {/* Message Content */}
              <Card className="mb-3">
                <Card.Body>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{selectedMessage.message.content}</div>
                </Card.Body>
              </Card>

              {/* Acknowledgment Section */}
              {selectedMessage.message.requiresAck && (
                <Card className={selectedMessage.recipient.isAcknowledged ? 'border-success' : 'border-warning'}>
                  <Card.Header className={selectedMessage.recipient.isAcknowledged ? 'bg-success-subtle' : 'bg-warning-subtle'}>
                    <div className="d-flex align-items-center gap-2">
                      {selectedMessage.recipient.isAcknowledged ? (
                        <>
                          <BsCheckCircle className="text-success" />
                          <strong>Acknowledged</strong>
                        </>
                      ) : (
                        <>
                          <BsExclamationCircle className="text-warning" />
                          <strong>Acknowledgment Required</strong>
                        </>
                      )}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    {selectedMessage.recipient.isAcknowledged ? (
                      <div>
                        <div className="mb-2">
                          <strong>Acknowledged on:</strong>{' '}
                          {selectedMessage.recipient.acknowledgedAt
                            ? new Date(selectedMessage.recipient.acknowledgedAt).toLocaleString('en-IN')
                            : '-'}
                        </div>
                        {selectedMessage.recipient.ackNote && (
                          <div>
                            <strong>Note:</strong> {selectedMessage.recipient.ackNote}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <Form.Group className="mb-3">
                          <Form.Label>Optional Note</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            placeholder="Add a note with your acknowledgment (optional)"
                            value={ackNote}
                            onChange={(e) => setAckNote(e.target.value)}
                          />
                        </Form.Group>
                        <Button
                          variant="success"
                          onClick={handleAcknowledge}
                          disabled={acknowledgeMutation.isPending}
                          className="d-flex align-items-center gap-2"
                        >
                          <BsCheckCircle />
                          {acknowledgeMutation.isPending ? 'Acknowledging...' : 'Acknowledge Message'}
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              )}

              {/* Delivery Status */}
              <div className="mt-3">
                <h6 className="text-muted">Delivery Status</h6>
                <Row>
                  {selectedMessage.recipient.pushStatus && (
                    <Col md={4}>
                      <small className="text-muted">Push Notification:</small>
                      <div>
                        <Badge bg={selectedMessage.recipient.pushStatus === 'Delivered' ? 'success' : 'secondary'}>
                          {selectedMessage.recipient.pushStatus}
                        </Badge>
                      </div>
                    </Col>
                  )}
                  {selectedMessage.recipient.smsStatus && (
                    <Col md={4}>
                      <small className="text-muted">SMS:</small>
                      <div>
                        <Badge bg={selectedMessage.recipient.smsStatus === 'Delivered' ? 'success' : 'secondary'}>
                          {selectedMessage.recipient.smsStatus}
                        </Badge>
                      </div>
                    </Col>
                  )}
                  {selectedMessage.recipient.emailStatus && (
                    <Col md={4}>
                      <small className="text-muted">Email:</small>
                      <div>
                        <Badge bg={selectedMessage.recipient.emailStatus === 'Delivered' ? 'success' : 'secondary'}>
                          {selectedMessage.recipient.emailStatus}
                        </Badge>
                      </div>
                    </Col>
                  )}
                </Row>
              </div>
            </div>
          ) : (
            <p>No message selected</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
