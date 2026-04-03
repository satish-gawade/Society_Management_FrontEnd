import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Container, Row, Col, Card, Button, Table, Badge, Form, Modal, Alert, Spinner, Tabs, Tab } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { numberGeneratorService } from '../../services';
import type {
  NumberGeneratorConfig,
} from '../../../api-types';
import { buildSampleNumber, buildFormatString } from '../../utils/numberFormatter';

const NumberGeneratorPage = () => {
  const queryClient = useQueryClient();
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingConfig, setEditingConfig] = useState<NumberGeneratorConfig | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedConfigId, setSelectedConfigId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('configs');

  // Form state for create/edit
  const [formData, setFormData] = useState({
    entityType: 'Bill',
    prefix: 'BIL',
    includeYear: true,
    includeMonth: true,
    includeDate: false,
    separator: '-',
    sequenceLength: 5,
    sequenceStart: 1,
    resetFrequency: 'Monthly',
    enableAudit: true,
  });

  // Query: Get all configs
  const {
    data: configs = [],
    isLoading: isLoadingConfigs,
    error: configsError,
  } = useQuery({
    queryKey: ['number-configs'],
    queryFn: () => numberGeneratorService.getNumberConfigs(),
  });

  // Query: Get generated numbers for selected config
  const {
    data: generatedData,
    isLoading: isLoadingGenerated,
  } = useQuery({
    queryKey: ['generated-numbers', selectedConfigId],
    queryFn: () =>
      numberGeneratorService.getGeneratedNumbers({
        configId: selectedConfigId || undefined,
        page: 1,
        limit: 50,
      }),
    enabled: !!selectedConfigId && showHistoryModal,
    refetchInterval: 30000, // Refresh every 30s
  });

  // Query: Get audit logs
  const {
    data: auditData,
    isLoading: isLoadingAudit,
  } = useQuery({
    queryKey: ['audit-logs', selectedConfigId],
    queryFn: () =>
      numberGeneratorService.getAuditLogs({
        configId: selectedConfigId || undefined,
        page: 1,
        limit: 100,
      }),
    enabled: activeTab === 'audit',
    refetchInterval: 30000,
  });

  // Mutation: Create config
  const createConfigMutation = useMutation({
    mutationFn: numberGeneratorService.createNumberConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['number-configs'] });
      toast.success('Number generator configuration created successfully');
      setShowNewModal(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create configuration');
    },
  });

  // Mutation: Update config
  const updateConfigMutation = useMutation({
    mutationFn: ({ configId, data }: { configId: string; data: any }) =>
      numberGeneratorService.updateNumberConfig(configId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['number-configs'] });
      toast.success('Configuration updated successfully');
      setShowEditModal(false);
      setEditingConfig(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update configuration');
    },
  });

  // Mutation: Delete config
  const deleteConfigMutation = useMutation({
    mutationFn: numberGeneratorService.deleteNumberConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['number-configs'] });
      toast.success('Configuration deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete configuration');
    },
  });

  // Mutation: Reset sequence
  const resetSequenceMutation = useMutation({
    mutationFn: numberGeneratorService.resetSequence,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['number-configs'] });
      toast.success('Sequence reset successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reset sequence');
    },
  });

  const resetForm = () => {
    setFormData({
      entityType: 'Bill',
      prefix: 'BIL',
      includeYear: true,
      includeMonth: true,
      includeDate: false,
      separator: '-',
      sequenceLength: 5,
      sequenceStart: 1,
      resetFrequency: 'Monthly',
      enableAudit: true,
    });
  };

  const handleOpenNew = () => {
    resetForm();
    setShowNewModal(true);
  };

  const handleOpenEdit = (config: NumberGeneratorConfig) => {
    setEditingConfig(config);
    setFormData({
      entityType: config.entityType,
      prefix: config.prefix,
      includeYear: config.includeYear,
      includeMonth: config.includeMonth,
      includeDate: config.includeDate,
      separator: config.separator,
      sequenceLength: config.sequenceLength,
      sequenceStart: config.sequenceStart,
      resetFrequency: config.resetFrequency,
      enableAudit: config.enableAudit,
    });
    setShowEditModal(true);
  };

  const handleDelete = (configId: string) => {
    if (window.confirm('Are you sure you want to delete this configuration?')) {
      deleteConfigMutation.mutate(configId);
    }
  };

  const handleResetSequence = (configId: string) => {
    if (window.confirm('Are you sure you want to reset the sequence counter? This will restart from the initial value.')) {
      resetSequenceMutation.mutate(configId);
    }
  };

  const handleShowHistory = (configId: string) => {
    setSelectedConfigId(configId);
    setShowHistoryModal(true);
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    createConfigMutation.mutate(formData);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingConfig) {
      updateConfigMutation.mutate({
        configId: editingConfig.configId,
        data: formData,
      });
    }
  };

  const sampleNumber = useMemo(
    () =>
      buildSampleNumber(
        formData.prefix,
        formData.includeYear,
        formData.includeMonth,
        formData.separator,
        formData.sequenceLength
      ),
    [formData]
  );

  const formatString = useMemo(
    () =>
      buildFormatString(
        formData.prefix,
        formData.includeYear,
        formData.includeMonth,
        formData.separator,
        formData.sequenceLength
      ),
    [formData]
  );

  if (isLoadingConfigs) {
    return (
      <Container className="py-4 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading configurations...</p>
      </Container>
    );
  }

  if (configsError) {
    return (
      <Container className="py-4">
        <Alert variant="danger">
          Failed to load number generator configurations. Please try again.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2>Number Generator Configuration</h2>
          <p className="text-muted">
            Configure automatic numbering for bills, receipts, and other entities
          </p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={handleOpenNew}>
            + New Configuration
          </Button>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'configs')} className="mb-3">
        <Tab eventKey="configs" title="Configurations">
          <Card>
            <Card.Body>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Entity Type</th>
                    <th>Prefix</th>
                    <th>Format</th>
                    <th>Sample</th>
                    <th>Current Sequence</th>
                    <th>Reset Frequency</th>
                    <th>Last Reset</th>
                    <th>Next Reset</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {configs.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center text-muted py-4">
                        No configurations found. Create one to get started.
                      </td>
                    </tr>
                  ) : (
                    configs.map((config) => (
                      <tr key={config.configId}>
                        <td>
                          <Badge bg="secondary">{config.entityType}</Badge>
                        </td>
                        <td>
                          <code className="text-primary">{config.prefix}</code>
                        </td>
                        <td>
                          <code className="text-muted">{config.format}</code>
                        </td>
                        <td>
                          <code className="fw-bold">{config.sample}</code>
                        </td>
                        <td className="text-center">
                          <Badge bg="info">{config.currentSequence}</Badge>
                        </td>
                        <td>
                          <Badge bg="warning" text="dark">
                            {config.resetFrequency}
                          </Badge>
                        </td>
                        <td>
                          {config.lastResetAt
                            ? new Date(config.lastResetAt).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>
                          {config.nextResetAt
                            ? new Date(config.nextResetAt).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>
                          <Badge bg={config.isActive ? 'success' : 'secondary'}>
                            {config.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <Button
                              size="sm"
                              variant="outline-primary"
                              onClick={() => handleOpenEdit(config)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-warning"
                              onClick={() => handleResetSequence(config.configId)}
                              disabled={resetSequenceMutation.isPending}
                            >
                              Reset
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-info"
                              onClick={() => handleShowHistory(config.configId)}
                            >
                              History
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => handleDelete(config.configId)}
                              disabled={deleteConfigMutation.isPending}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="audit" title="Audit Log">
          <Card>
            <Card.Body>
              {isLoadingAudit ? (
                <div className="text-center py-4">
                  <Spinner animation="border" size="sm" />
                  <p className="mt-2 text-muted">Loading audit logs...</p>
                </div>
              ) : (
                <Table responsive hover size="sm">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Action</th>
                      <th>Config ID</th>
                      <th>Old Value</th>
                      <th>New Value</th>
                      <th>Sequence</th>
                      <th>Period</th>
                      <th>Details</th>
                      <th>User</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!auditData || auditData.logs.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-muted py-4">
                          No audit logs found
                        </td>
                      </tr>
                    ) : (
                      auditData.logs.map((log) => (
                        <tr key={log.auditId}>
                          <td>{new Date(log.createdAt).toLocaleString()}</td>
                          <td>
                            <Badge
                              bg={
                                log.action === 'Generated'
                                  ? 'success'
                                  : log.action === 'Reset'
                                  ? 'warning'
                                  : log.action === 'Collision'
                                  ? 'danger'
                                  : 'secondary'
                              }
                            >
                              {log.action}
                            </Badge>
                          </td>
                          <td>
                            <small className="text-muted">{log.configId.slice(0, 8)}...</small>
                          </td>
                          <td>
                            {log.oldValue && <code className="text-danger">{log.oldValue}</code>}
                          </td>
                          <td>
                            {log.newValue && <code className="text-success">{log.newValue}</code>}
                          </td>
                          <td>{log.sequenceValue ?? '—'}</td>
                          <td>{log.period ?? '—'}</td>
                          <td>
                            <small className="text-muted">{log.details}</small>
                          </td>
                          <td>
                            <small>{log.createdBy ?? '—'}</small>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Create Modal */}
      <Modal show={showNewModal} onHide={() => setShowNewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Number Generator Configuration</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitNew}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Entity Type *</Form.Label>
                  <Form.Select
                    value={formData.entityType}
                    onChange={(e) => setFormData({ ...formData, entityType: e.target.value })}
                    required
                  >
                    <option value="Bill">Bill</option>
                    <option value="Payment">Payment</option>
                    <option value="Receipt">Receipt</option>
                    <option value="Complaint">Complaint</option>
                    <option value="User">User</option>
                    <option value="Unit">Unit</option>
                    <option value="Custom">Custom</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Prefix *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.prefix}
                    onChange={(e) =>
                      setFormData({ ...formData, prefix: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g., BIL, PAY, REC"
                    required
                    maxLength={10}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Include Year"
                    checked={formData.includeYear}
                    onChange={(e) => setFormData({ ...formData, includeYear: e.target.checked })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Include Month"
                    checked={formData.includeMonth}
                    onChange={(e) => setFormData({ ...formData, includeMonth: e.target.checked })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Include Date"
                    checked={formData.includeDate}
                    onChange={(e) => setFormData({ ...formData, includeDate: e.target.checked })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Separator *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.separator}
                    onChange={(e) => setFormData({ ...formData, separator: e.target.value })}
                    placeholder="e.g., -, /, _"
                    required
                    maxLength={3}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Sequence Length *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.sequenceLength}
                    onChange={(e) =>
                      setFormData({ ...formData, sequenceLength: parseInt(e.target.value, 10) })
                    }
                    min={3}
                    max={10}
                    required
                  />
                  <Form.Text className="text-muted">Number of digits (3-10)</Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Start From *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.sequenceStart}
                    onChange={(e) =>
                      setFormData({ ...formData, sequenceStart: parseInt(e.target.value, 10) })
                    }
                    min={1}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Reset Frequency *</Form.Label>
                  <Form.Select
                    value={formData.resetFrequency}
                    onChange={(e) => setFormData({ ...formData, resetFrequency: e.target.value })}
                    required
                  >
                    <option value="Never">Never</option>
                    <option value="Daily">Daily</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Enable Audit Trail"
                    checked={formData.enableAudit}
                    onChange={(e) => setFormData({ ...formData, enableAudit: e.target.checked })}
                  />
                  <Form.Text className="text-muted">
                    Track all number generations for compliance
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <Alert variant="info">
              <strong>Preview:</strong>
              <div className="mt-2">
                <div>
                  <strong>Format:</strong> <code className="ms-2">{formatString}</code>
                </div>
                <div className="mt-1">
                  <strong>Sample:</strong> <code className="ms-2 text-primary">{sampleNumber}</code>
                </div>
              </div>
            </Alert>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowNewModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={createConfigMutation.isPending}>
              {createConfigMutation.isPending ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Creating...
                </>
              ) : (
                'Create Configuration'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Configuration</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitEdit}>
          <Modal.Body>
            {/* Same form fields as Create Modal */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Entity Type *</Form.Label>
                  <Form.Select
                    value={formData.entityType}
                    onChange={(e) => setFormData({ ...formData, entityType: e.target.value })}
                    required
                    disabled
                  >
                    <option value="Bill">Bill</option>
                    <option value="Payment">Payment</option>
                    <option value="Receipt">Receipt</option>
                    <option value="Complaint">Complaint</option>
                    <option value="User">User</option>
                    <option value="Unit">Unit</option>
                    <option value="Custom">Custom</option>
                  </Form.Select>
                  <Form.Text className="text-muted">Entity type cannot be changed</Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Prefix *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.prefix}
                    onChange={(e) =>
                      setFormData({ ...formData, prefix: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g., BIL, PAY, REC"
                    required
                    maxLength={10}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Include Year"
                    checked={formData.includeYear}
                    onChange={(e) => setFormData({ ...formData, includeYear: e.target.checked })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Include Month"
                    checked={formData.includeMonth}
                    onChange={(e) => setFormData({ ...formData, includeMonth: e.target.checked })}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Include Date"
                    checked={formData.includeDate}
                    onChange={(e) => setFormData({ ...formData, includeDate: e.target.checked })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Alert variant="info">
              <strong>Preview:</strong>
              <div className="mt-2">
                <div>
                  <strong>Format:</strong> <code className="ms-2">{formatString}</code>
                </div>
                <div className="mt-1">
                  <strong>Sample:</strong> <code className="ms-2 text-primary">{sampleNumber}</code>
                </div>
              </div>
            </Alert>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={updateConfigMutation.isPending}>
              {updateConfigMutation.isPending ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Updating...
                </>
              ) : (
                'Update Configuration'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* History Modal */}
      <Modal show={showHistoryModal} onHide={() => setShowHistoryModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Generated Numbers History</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {isLoadingGenerated ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-2">Loading history...</p>
            </div>
          ) : (
            <>
              {generatedData && (
                <Row className="mb-3">
                  <Col md={3}>
                    <Card className="text-center">
                      <Card.Body>
                        <h5>{generatedData.summary.totalGenerated}</h5>
                        <small className="text-muted">Total Generated</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center">
                      <Card.Body>
                        <h5>{generatedData.summary.currentPeriod}</h5>
                        <small className="text-muted">Current Period</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center">
                      <Card.Body>
                        <h5>{generatedData.summary.currentSequence}</h5>
                        <small className="text-muted">Current Sequence</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center">
                      <Card.Body>
                        <h5>
                          <code className="text-primary">{generatedData.summary.nextNumber}</code>
                        </h5>
                        <small className="text-muted">Next Number</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}

              <Table responsive hover size="sm">
                <thead>
                  <tr>
                    <th>Generated Number</th>
                    <th>Entity Type</th>
                    <th>Entity ID</th>
                    <th>Sequence</th>
                    <th>Period</th>
                    <th>Generated At</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {!generatedData || generatedData.numbers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">
                        No generated numbers found
                      </td>
                    </tr>
                  ) : (
                    generatedData.numbers.map((num) => (
                      <tr key={num.numberId}>
                        <td>
                          <code className="fw-bold text-primary">{num.generatedNumber}</code>
                        </td>
                        <td>
                          <Badge bg="secondary">{num.entityType}</Badge>
                        </td>
                        <td>
                          <small className="text-muted">{num.entityId.slice(0, 8)}...</small>
                        </td>
                        <td>{num.sequenceValue}</td>
                        <td>{num.period}</td>
                        <td>{new Date(num.generatedAt).toLocaleString()}</td>
                        <td>
                          <Badge bg={num.isActive ? 'success' : 'secondary'}>
                            {num.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowHistoryModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default NumberGeneratorPage;
