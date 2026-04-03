import { useState } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Badge,
  Alert,
  Modal,
} from 'react-bootstrap';
import {
  BsSend,
  BsClock,
  BsEye,
  BsSave,
  BsEnvelope,
  BsPhone,
  BsBell,
  BsCheckCircle,
} from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { messagingService } from '@/services';
import AudienceSelector from '@/components/messaging/AudienceSelector';
import type { CreateMessageRequest } from '../../../api-types';

interface MessageFormData {
  title: string;
  content: string;
  category: string;
  priority: string;
  templateId: string;
  sendPush: boolean;
  sendSms: boolean;
  sendEmail: boolean;
  requiresAck: boolean;
  ackDeadline: string;
}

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

const MessageComposePage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Form state
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MessageFormData>({
    defaultValues: {
      title: '',
      content: '',
      category: 'GeneralAnnouncement',
      priority: 'Normal',
      templateId: '',
      sendPush: true,
      sendSms: false,
      sendEmail: true,
      requiresAck: false,
      ackDeadline: '',
    },
  });

  // Audience state
  const [targetType, setTargetType] = useState('All');
  const [selectedBuildings, setSelectedBuildings] = useState<string[]>([]);
  const [selectedWings, setSelectedWings] = useState<string[]>([]);
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Modal states
  const [showPreview, setShowPreview] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');

  // Template state
  const [templateVariables, setTemplateVariables] = useState<Record<string, string>>({});

  // Fetch templates
  const { data: templates } = useQuery({
    queryKey: ['message-templates'],
    queryFn: () => messagingService.getTemplates(),
  });

  // Watch form values for preview
  const formValues = watch();
  const selectedTemplateId = watch('templateId');

  // Apply template mutation
  const applyTemplateMutation = useMutation({
    mutationFn: (data: { templateId: string; variables: Record<string, string> }) =>
      messagingService.applyTemplate(data),
    onSuccess: (data) => {
      setValue('title', data.subject);
      setValue('content', data.content);
      toast.success('Template applied successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to apply template: ${error.message}`);
    },
  });

  // Create draft mutation
  const createDraftMutation = useMutation({
    mutationFn: (data: CreateMessageRequest) => messagingService.createMessage(data),
    onSuccess: () => {
      toast.success('Message saved as draft');
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      navigate('/messaging');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save draft: ${error.message}`);
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { message: CreateMessageRequest; sendNow: boolean; scheduledAt?: string }) => {
      const message = await messagingService.createMessage(data.message);
      return messagingService.sendMessage({
        messageId: message.messageId,
        sendNow: data.sendNow,
        scheduledAt: data.scheduledAt,
      });
    },
    onSuccess: (_, variables) => {
      if (variables.sendNow) {
        toast.success('Message sent successfully!');
      } else {
        toast.success('Message scheduled successfully!');
      }
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      navigate('/messaging');
    },
    onError: (error: Error) => {
      toast.error(`Failed to send message: ${error.message}`);
    },
  });

  const handleApplyTemplate = () => {
    if (!selectedTemplateId) return;

    const template = templates?.find((t) => t.templateId === selectedTemplateId);
    if (!template) return;

    // Check if template has variables
    if (template.variables.length > 0) {
      // Show modal to input variable values
      const vars: Record<string, string> = {};
      template.variables.forEach((varName) => {
        const value = prompt(`Enter value for ${varName}:`);
        if (value) vars[varName] = value;
      });
      setTemplateVariables(vars);
      applyTemplateMutation.mutate({ templateId: selectedTemplateId, variables: vars });
    } else {
      applyTemplateMutation.mutate({ templateId: selectedTemplateId, variables: {} });
    }
  };

  const handleSaveDraft = handleSubmit((data) => {
    const request: CreateMessageRequest = {
      title: data.title,
      content: data.content,
      category: data.category,
      priority: data.priority,
      templateId: data.templateId || undefined,
      templateVariables: Object.keys(templateVariables).length > 0 ? templateVariables : undefined,
      targetType,
      targetBuildingIds: selectedBuildings.length > 0 ? selectedBuildings : undefined,
      targetWingIds: selectedWings.length > 0 ? selectedWings : undefined,
      targetUnitIds: selectedUnits.length > 0 ? selectedUnits : undefined,
      targetUserIds: selectedUsers.length > 0 ? selectedUsers : undefined,
      sendPush: data.sendPush,
      sendSms: data.sendSms,
      sendEmail: data.sendEmail,
      requiresAck: data.requiresAck,
      ackDeadline: data.requiresAck && data.ackDeadline ? data.ackDeadline : undefined,
    };

    createDraftMutation.mutate(request);
  });

  const handleSendNow = handleSubmit((data) => {
    const request: CreateMessageRequest = {
      title: data.title,
      content: data.content,
      category: data.category,
      priority: data.priority,
      templateId: data.templateId || undefined,
      templateVariables: Object.keys(templateVariables).length > 0 ? templateVariables : undefined,
      targetType,
      targetBuildingIds: selectedBuildings.length > 0 ? selectedBuildings : undefined,
      targetWingIds: selectedWings.length > 0 ? selectedWings : undefined,
      targetUnitIds: selectedUnits.length > 0 ? selectedUnits : undefined,
      targetUserIds: selectedUsers.length > 0 ? selectedUsers : undefined,
      sendPush: data.sendPush,
      sendSms: data.sendSms,
      sendEmail: data.sendEmail,
      requiresAck: data.requiresAck,
      ackDeadline: data.requiresAck && data.ackDeadline ? data.ackDeadline : undefined,
    };

    sendMessageMutation.mutate({ message: request, sendNow: true });
  });

  const handleScheduleSend = handleSubmit((data) => {
    if (!scheduledAt) {
      toast.error('Please select a date and time');
      return;
    }

    const request: CreateMessageRequest = {
      title: data.title,
      content: data.content,
      category: data.category,
      priority: data.priority,
      templateId: data.templateId || undefined,
      templateVariables: Object.keys(templateVariables).length > 0 ? templateVariables : undefined,
      targetType,
      targetBuildingIds: selectedBuildings.length > 0 ? selectedBuildings : undefined,
      targetWingIds: selectedWings.length > 0 ? selectedWings : undefined,
      targetUnitIds: selectedUnits.length > 0 ? selectedUnits : undefined,
      targetUserIds: selectedUsers.length > 0 ? selectedUsers : undefined,
      sendPush: data.sendPush,
      sendSms: data.sendSms,
      sendEmail: data.sendEmail,
      requiresAck: data.requiresAck,
      ackDeadline: data.requiresAck && data.ackDeadline ? data.ackDeadline : undefined,
      scheduledAt,
    };

    sendMessageMutation.mutate({ message: request, sendNow: false, scheduledAt });
    setShowSchedule(false);
  });

  const isFormValid =
    formValues.title && formValues.content && (formValues.sendPush || formValues.sendSms || formValues.sendEmail);

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2>Compose Message</h2>
          <p className="text-muted">Create targeted messages with multi-channel delivery</p>
        </Col>
      </Row>

      <Form>
        <Row>
          <Col lg={8}>
            <Card className="mb-4">
              <Card.Header className="fw-semibold">Message Details</Card.Header>
              <Card.Body>
                {/* Template Selector */}
                <Form.Group className="mb-3">
                  <Form.Label>Use Template (Optional)</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Select {...register('templateId')} style={{ flex: 1 }}>
                      <option value="">-- No Template --</option>
                      {templates?.filter((t) => t.isActive).map((template) => (
                        <option key={template.templateId} value={template.templateId}>
                          {template.name} ({template.category})
                        </option>
                      ))}
                    </Form.Select>
                    <Button
                      variant="outline-primary"
                      onClick={handleApplyTemplate}
                      disabled={!selectedTemplateId || applyTemplateMutation.isPending}
                    >
                      Apply
                    </Button>
                  </div>
                  {selectedTemplateId && (
                    <Form.Text className="text-muted">
                      Applying a template will replace your current title and content
                    </Form.Text>
                  )}
                </Form.Group>

                {/* Title */}
                <Form.Group className="mb-3">
                  <Form.Label>
                    Title <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter message title"
                    {...register('title', { required: 'Title is required', maxLength: 200 })}
                    isInvalid={!!errors.title}
                  />
                  <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
                </Form.Group>

                {/* Content */}
                <Form.Group className="mb-3">
                  <Form.Label>
                    Content <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={8}
                    placeholder="Enter message content..."
                    {...register('content', { required: 'Content is required', maxLength: 5000 })}
                    isInvalid={!!errors.content}
                  />
                  <Form.Text className="text-muted">
                    {formValues.content?.length || 0}/5000 characters
                  </Form.Text>
                  <Form.Control.Feedback type="invalid">{errors.content?.message}</Form.Control.Feedback>
                </Form.Group>

                {/* Category and Priority */}
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Category</Form.Label>
                      <Form.Select {...register('category')}>
                        {MESSAGE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat.replace(/([A-Z])/g, ' $1').trim()}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Priority</Form.Label>
                      <Form.Select {...register('priority')}>
                        <option value="Low">Low</option>
                        <option value="Normal">Normal</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Acknowledgment */}
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Require Acknowledgment"
                    {...register('requiresAck')}
                  />
                  {formValues.requiresAck && (
                    <div className="mt-2">
                      <Form.Label>Acknowledgment Deadline</Form.Label>
                      <Form.Control
                        type="datetime-local"
                        {...register('ackDeadline')}
                      />
                      <Form.Text className="text-muted">
                        Optional: Set a deadline for residents to acknowledge this message
                      </Form.Text>
                    </div>
                  )}
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Audience Selector */}
            <Card className="mb-4">
              <Card.Header className="fw-semibold">Target Audience</Card.Header>
              <Card.Body>
                <AudienceSelector
                  targetType={targetType}
                  selectedBuildings={selectedBuildings}
                  selectedWings={selectedWings}
                  selectedUnits={selectedUnits}
                  selectedUsers={selectedUsers}
                  onTargetTypeChange={setTargetType}
                  onBuildingsChange={setSelectedBuildings}
                  onWingsChange={setSelectedWings}
                  onUnitsChange={setSelectedUnits}
                  onUsersChange={setSelectedUsers}
                />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            {/* Delivery Channels */}
            <Card className="mb-4">
              <Card.Header className="fw-semibold">Delivery Channels</Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="sendPush"
                    label={
                      <>
                        <BsBell className="me-2 text-primary" />
                        Push Notification
                      </>
                    }
                    {...register('sendPush')}
                  />
                  <Form.Text className="text-muted d-block ms-4">
                    Instant alerts to mobile app users
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="sendSms"
                    label={
                      <>
                        <BsPhone className="me-2 text-success" />
                        SMS
                      </>
                    }
                    {...register('sendSms')}
                  />
                  <Form.Text className="text-muted d-block ms-4">
                    Text messages to mobile numbers
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="sendEmail"
                    label={
                      <>
                        <BsEnvelope className="me-2 text-info" />
                        Email
                      </>
                    }
                    {...register('sendEmail')}
                  />
                  <Form.Text className="text-muted d-block ms-4">
                    Detailed message to email addresses
                  </Form.Text>
                </Form.Group>

                {!formValues.sendPush && !formValues.sendSms && !formValues.sendEmail && (
                  <Alert variant="warning" className="small">
                    Please select at least one delivery channel
                  </Alert>
                )}
              </Card.Body>
            </Card>

            {/* Actions */}
            <Card>
              <Card.Body>
                <div className="d-grid gap-2">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleSendNow}
                    disabled={!isFormValid || isSubmitting || sendMessageMutation.isPending}
                  >
                    <BsSend className="me-2" />
                    {sendMessageMutation.isPending ? 'Sending...' : 'Send Now'}
                  </Button>

                  <Button
                    variant="outline-primary"
                    onClick={() => setShowSchedule(true)}
                    disabled={!isFormValid || isSubmitting}
                  >
                    <BsClock className="me-2" />
                    Schedule Send
                  </Button>

                  <Button
                    variant="outline-secondary"
                    onClick={() => setShowPreview(true)}
                    disabled={!formValues.title && !formValues.content}
                  >
                    <BsEye className="me-2" />
                    Preview
                  </Button>

                  <Button
                    variant="outline-secondary"
                    onClick={handleSaveDraft}
                    disabled={!formValues.title || isSubmitting || createDraftMutation.isPending}
                  >
                    <BsSave className="me-2" />
                    {createDraftMutation.isPending ? 'Saving...' : 'Save as Draft'}
                  </Button>

                  <Button variant="outline-danger" onClick={() => navigate('/messaging')}>
                    Cancel
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Form>

      {/* Preview Modal */}
      <Modal show={showPreview} onHide={() => setShowPreview(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Message Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <div className="d-flex gap-2 mb-2">
              <Badge bg="secondary">{formValues.category}</Badge>
              <Badge bg={
                formValues.priority === 'Urgent' ? 'danger' :
                formValues.priority === 'High' ? 'warning' :
                formValues.priority === 'Normal' ? 'info' : 'secondary'
              }>
                {formValues.priority}
              </Badge>
            </div>
            <h4>{formValues.title || 'Untitled Message'}</h4>
            <div className="text-muted small mb-3">
              Channels:{' '}
              {formValues.sendPush && <Badge bg="primary" className="me-1">Push</Badge>}
              {formValues.sendSms && <Badge bg="success" className="me-1">SMS</Badge>}
              {formValues.sendEmail && <Badge bg="info" className="me-1">Email</Badge>}
            </div>
            <div className="border rounded p-3" style={{ whiteSpace: 'pre-wrap' }}>
              {formValues.content || 'No content...'}
            </div>
            {formValues.requiresAck && (
              <Alert variant="info" className="mt-3">
                <BsCheckCircle className="me-2" />
                Acknowledgment required
                {formValues.ackDeadline && ` by ${new Date(formValues.ackDeadline).toLocaleString()}`}
              </Alert>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPreview(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Schedule Modal */}
      <Modal show={showSchedule} onHide={() => setShowSchedule(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Schedule Message</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Select Date and Time</Form.Label>
            <Form.Control
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
            />
            <Form.Text className="text-muted">
              Message will be sent automatically at the scheduled time
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSchedule(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleScheduleSend}
            disabled={!scheduledAt || sendMessageMutation.isPending}
          >
            {sendMessageMutation.isPending ? 'Scheduling...' : 'Schedule'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MessageComposePage;
