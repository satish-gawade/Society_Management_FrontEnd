import { useState } from 'react';
import { Container, Row, Col, Card, Badge, ProgressBar, Table, Tabs, Tab, Button } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BsEnvelope,
  BsPhone,
  BsBell,
  BsCheckCircle,
  BsXCircle,
  BsClock,
  BsEye,
  BsArrowLeft,
  BsPeople,
} from 'react-icons/bs';
import { useQuery } from '@tanstack/react-query';
import { messagingService } from '@/services';

const MessageAnalyticsPage = () => {
  const { messageId } = useParams<{ messageId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch message analytics
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['message-analytics', messageId],
    queryFn: () => messagingService.getMessageAnalytics(messageId!),
    enabled: !!messageId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading || !analytics) {
    return (
      <Container fluid className="py-4">
        <div className="text-center py-5">Loading analytics...</div>
      </Container>
    );
  }

  const message = analytics.message;
  const stats = analytics.deliveryStats;

  // Calculate percentages
  const totalRecipients = analytics.totalRecipients;
  const ackPercentage = analytics.ackPercentage;

  const pushDeliveryRate = totalRecipients > 0 && message.sendPush
    ? (stats.push.delivered / totalRecipients) * 100
    : 0;
  const pushReadRate = totalRecipients > 0 && message.sendPush
    ? (stats.push.read / totalRecipients) * 100
    : 0;
  const smsDeliveryRate = totalRecipients > 0 && message.sendSms
    ? (stats.sms.delivered / totalRecipients) * 100
    : 0;
  const emailDeliveryRate = totalRecipients > 0 && message.sendEmail
    ? (stats.email.delivered / totalRecipients) * 100
    : 0;
  const emailOpenRate = totalRecipients > 0 && message.sendEmail
    ? (stats.email.opened / totalRecipients) * 100
    : 0;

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
          <Button variant="outline-secondary" size="sm" onClick={() => navigate('/messaging')} className="mb-2">
            <BsArrowLeft className="me-2" />
            Back to Messages
          </Button>
          <h2>{message.title}</h2>
          <div className="d-flex gap-2 align-items-center">
            <Badge bg={STATUS_COLORS[message.status]}>{message.status}</Badge>
            <Badge bg={PRIORITY_COLORS[message.priority]}>{message.priority}</Badge>
            <Badge bg="light" text="dark">{message.category.replace(/([A-Z])/g, ' $1').trim()}</Badge>
            <span className="text-muted">|</span>
            <span className="text-muted small">Sent: {new Date(message.sentAt || message.createdAt).toLocaleString()}</span>
          </div>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <BsPeople className="fs-1 text-primary mb-2" />
              <div className="fs-3 fw-bold">{totalRecipients}</div>
              <div className="text-muted small">Total Recipients</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className={`text-center h-100 ${message.requiresAck ? 'border-success' : ''}`}>
            <Card.Body>
              <BsCheckCircle className={`fs-1 mb-2 ${message.requiresAck ? 'text-success' : 'text-muted'}`} />
              <div className="fs-3 fw-bold">{analytics.totalAcknowledged}</div>
              <div className="text-muted small">
                {message.requiresAck ? `Acknowledged (${ackPercentage.toFixed(1)}%)` : 'No Ack Required'}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className={`text-center h-100 ${message.sendPush ? 'border-primary' : ''}`}>
            <Card.Body>
              <BsBell className={`fs-1 mb-2 ${message.sendPush ? 'text-primary' : 'text-muted'}`} />
              <div className="fs-4 fw-bold">{stats.push.delivered}</div>
              <div className="text-muted small">Push Delivered</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className={`text-center h-100 ${message.sendSms ? 'border-success' : ''}`}>
            <Card.Body>
              <BsPhone className={`fs-1 mb-2 ${message.sendSms ? 'text-success' : 'text-muted'}`} />
              <div className="fs-4 fw-bold">{stats.sms.delivered}</div>
              <div className="text-muted small">SMS Delivered</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className={`text-center h-100 ${message.sendEmail ? 'border-info' : ''}`}>
            <Card.Body>
              <BsEnvelope className={`fs-1 mb-2 ${message.sendEmail ? 'text-info' : 'text-muted'}`} />
              <div className="fs-4 fw-bold">{stats.email.delivered}</div>
              <div className="text-muted small">Email Delivered</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tabs */}
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'overview')} className="mb-3">
        <Tab eventKey="overview" title="Overview">
          <Row>
            <Col lg={6}>
              {/* Delivery Stats */}
              {message.sendPush && (
                <Card className="mb-3">
                  <Card.Header className="fw-semibold">
                    <BsBell className="me-2 text-primary" />
                    Push Notifications
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Delivered</span>
                        <span className="small fw-semibold">
                          {stats.push.delivered} / {totalRecipients} ({pushDeliveryRate.toFixed(1)}%)
                        </span>
                      </div>
                      <ProgressBar now={pushDeliveryRate} variant="success" />
                    </div>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Read</span>
                        <span className="small fw-semibold">
                          {stats.push.read} / {totalRecipients} ({pushReadRate.toFixed(1)}%)
                        </span>
                      </div>
                      <ProgressBar now={pushReadRate} variant="info" />
                    </div>
                    <div className="mb-0">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Failed</span>
                        <span className="small fw-semibold text-danger">{stats.push.failed}</span>
                      </div>
                      <ProgressBar
                        now={(stats.push.failed / totalRecipients) * 100}
                        variant="danger"
                      />
                    </div>
                  </Card.Body>
                </Card>
              )}

              {message.sendSms && (
                <Card className="mb-3">
                  <Card.Header className="fw-semibold">
                    <BsPhone className="me-2 text-success" />
                    SMS Messages
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Delivered</span>
                        <span className="small fw-semibold">
                          {stats.sms.delivered} / {totalRecipients} ({smsDeliveryRate.toFixed(1)}%)
                        </span>
                      </div>
                      <ProgressBar now={smsDeliveryRate} variant="success" />
                    </div>
                    <div className="mb-0">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Failed</span>
                        <span className="small fw-semibold text-danger">{stats.sms.failed}</span>
                      </div>
                      <ProgressBar
                        now={(stats.sms.failed / totalRecipients) * 100}
                        variant="danger"
                      />
                    </div>
                  </Card.Body>
                </Card>
              )}

              {message.sendEmail && (
                <Card className="mb-3">
                  <Card.Header className="fw-semibold">
                    <BsEnvelope className="me-2 text-info" />
                    Emails
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Delivered</span>
                        <span className="small fw-semibold">
                          {stats.email.delivered} / {totalRecipients} ({emailDeliveryRate.toFixed(1)}%)
                        </span>
                      </div>
                      <ProgressBar now={emailDeliveryRate} variant="success" />
                    </div>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Opened</span>
                        <span className="small fw-semibold">
                          {stats.email.opened} / {totalRecipients} ({emailOpenRate.toFixed(1)}%)
                        </span>
                      </div>
                      <ProgressBar now={emailOpenRate} variant="info" />
                    </div>
                    <div className="mb-0">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="small">Failed</span>
                        <span className="small fw-semibold text-danger">{stats.email.failed}</span>
                      </div>
                      <ProgressBar
                        now={(stats.email.failed / totalRecipients) * 100}
                        variant="danger"
                      />
                    </div>
                  </Card.Body>
                </Card>
              )}
            </Col>

            <Col lg={6}>
              {/* Acknowledgment Stats */}
              {message.requiresAck && (
                <Card className="mb-3">
                  <Card.Header className="fw-semibold">
                    <BsCheckCircle className="me-2 text-success" />
                    Acknowledgment Status
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span>Acknowledged</span>
                        <span className="fw-semibold">
                          {analytics.totalAcknowledged} / {totalRecipients}
                        </span>
                      </div>
                      <ProgressBar
                        now={ackPercentage}
                        variant="success"
                        label={`${ackPercentage.toFixed(1)}%`}
                      />
                    </div>
                    {message.ackDeadline && (
                      <div className="text-muted small">
                        <BsClock className="me-1" />
                        Deadline: {new Date(message.ackDeadline).toLocaleString()}
                      </div>
                    )}
                  </Card.Body>
                </Card>
              )}

              {/* Message Content */}
              <Card>
                <Card.Header className="fw-semibold">
                  <BsEye className="me-2" />
                  Message Content
                </Card.Header>
                <Card.Body>
                  <div className="border rounded p-3" style={{ whiteSpace: 'pre-wrap', maxHeight: '400px', overflowY: 'auto' }}>
                    {message.content}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="recipients" title={`Recipients (${analytics.recipients.length})`}>
          <Card>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Unit</th>
                    <th>Contact</th>
                    {message.sendPush && <th>Push</th>}
                    {message.sendSms && <th>SMS</th>}
                    {message.sendEmail && <th>Email</th>}
                    {message.requiresAck && <th>Ack</th>}
                  </tr>
                </thead>
                <tbody>
                  {analytics.recipients.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-muted">
                        No recipients found
                      </td>
                    </tr>
                  ) : (
                    analytics.recipients.map((recipient) => (
                      <tr key={recipient.recipientId}>
                        <td>{recipient.userName}</td>
                        <td>{recipient.unitNumber || '-'}</td>
                        <td>
                          <div className="small">
                            {recipient.mobile && <div>{recipient.mobile}</div>}
                            {recipient.email && <div className="text-muted">{recipient.email}</div>}
                          </div>
                        </td>
                        {message.sendPush && (
                          <td>
                            <Badge
                              bg={
                                recipient.pushStatus === 'Read'
                                  ? 'success'
                                  : recipient.pushStatus === 'Delivered'
                                  ? 'info'
                                  : recipient.pushStatus === 'Failed'
                                  ? 'danger'
                                  : 'secondary'
                              }
                            >
                              {recipient.pushStatus}
                            </Badge>
                          </td>
                        )}
                        {message.sendSms && (
                          <td>
                            <Badge
                              bg={
                                recipient.smsStatus === 'Delivered'
                                  ? 'success'
                                  : recipient.smsStatus === 'Failed'
                                  ? 'danger'
                                  : 'secondary'
                              }
                            >
                              {recipient.smsStatus}
                            </Badge>
                          </td>
                        )}
                        {message.sendEmail && (
                          <td>
                            <Badge
                              bg={
                                recipient.emailStatus === 'Opened'
                                  ? 'success'
                                  : recipient.emailStatus === 'Delivered'
                                  ? 'info'
                                  : recipient.emailStatus === 'Failed'
                                  ? 'danger'
                                  : 'secondary'
                              }
                            >
                              {recipient.emailStatus}
                            </Badge>
                          </td>
                        )}
                        {message.requiresAck && (
                          <td>
                            {recipient.isAcknowledged ? (
                              <span className="text-success">
                                <BsCheckCircle className="me-1" />
                                {new Date(recipient.acknowledgedAt!).toLocaleDateString()}
                              </span>
                            ) : (
                              <span className="text-muted">
                                <BsXCircle className="me-1" />
                                Pending
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default MessageAnalyticsPage;
