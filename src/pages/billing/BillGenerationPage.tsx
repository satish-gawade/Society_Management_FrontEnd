import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Alert,
  Spinner,
  Table,
  Badge,
  ProgressBar,
  ListGroup,
} from 'react-bootstrap';
import {
  BsFileEarmarkPlus,
  BsCalendar,
  BsBuildings,
  BsCheck,
  BsExclamationCircle,
  BsPlay,
  BsEye,
  BsCalculator,
} from 'react-icons/bs';
import { toast } from 'react-toastify';
import { adminBillingService, unitService } from '@/services';
import type { GenerateBillsResponse } from '@/services/adminBillingService';
import type { PreviewBillResponse } from '@/services/adminBillingService';
import { useAuth } from '@/hooks/useAuth';

export default function BillGenerationPage() {
  const { user } = useAuth();
  const [generationResult, setGenerationResult] = useState<GenerateBillsResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewResult, setPreviewResult] = useState<PreviewBillResponse | null>(null);
  const [selectedUnitForPreview, setSelectedUnitForPreview] = useState('');

  const societyId = user?.societyId || '';

  // Fetch units for preview dropdown
  const { data: unitsData } = useQuery({
    queryKey: ['units', societyId],
    queryFn: () => unitService.getUnits({ societyId: parseInt(societyId), limit: 1000 }),
    enabled: !!societyId,
  });

  // Fetch maintenance settings for dropdown
  const { data: maintenanceSettings } = useQuery({
    queryKey: ['maintenance-settings', societyId],
    queryFn: () => adminBillingService.getMaintenanceSettings(societyId),
    enabled: !!societyId,
  });

  // Preview bill mutation
  const previewMutation = useMutation({
    mutationFn: adminBillingService.previewBill,
    onSuccess: (data) => {
      setPreviewResult(data);
      toast.success('Bill preview generated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Preview failed: ${error.message}`);
      setPreviewResult(null);
    },
  });

  // Generate bills mutation
  const generateMutation = useMutation({
    mutationFn: adminBillingService.generateBills,
    onMutate: () => {
      setIsGenerating(true);
      setGenerationResult(null);
    },
    onSuccess: (data) => {
      setIsGenerating(false);
      setGenerationResult(data);
      if (data.failed === 0) {
        toast.success(`Successfully generated ${data.success} bills!`);
      } else {
        toast.warning(`Generated ${data.success} bills, ${data.failed} failed`);
      }
    },
    onError: (error: Error) => {
      setIsGenerating(false);
      toast.error(`Bill generation failed: ${error.message}`);
    },
  });

  const handleGenerate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      societyId,
      periodStart: formData.get('periodStart') as string,
      periodEnd: formData.get('periodEnd') as string,
      dueDate: formData.get('dueDate') as string,
      maintenanceSettingId: formData.get('maintenanceSettingId') as string || undefined,
      sendNotifications: formData.get('sendNotifications') === 'on',
      generatePdf: formData.get('generatePdf') === 'on',
    };

    if (window.confirm(
      `Generate bills for period ${data.periodStart} to ${data.periodEnd}?\n\n` +
      `This will create bills for all units in your society.`
    )) {
      generateMutation.mutate(data);
    }
  };

  const handlePreview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    if (!selectedUnitForPreview) {
      toast.warning('Please select a unit to preview');
      return;
    }

    const data = {
      unitId: selectedUnitForPreview,
      periodStart: formData.get('previewPeriodStart') as string,
      periodEnd: formData.get('previewPeriodEnd') as string,
      maintenanceSettingId: formData.get('previewMaintenanceSettingId') as string || undefined,
    };

    previewMutation.mutate(data);
  };

  // Calculate default dates
  const getDefaultDates = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const periodStart = new Date(year, month, 1).toISOString().split('T')[0];
    const periodEnd = new Date(year, month + 1, 0).toISOString().split('T')[0];
    const dueDate = new Date(year, month, 10).toISOString().split('T')[0];

    return { periodStart, periodEnd, dueDate };
  };

  const defaultDates = getDefaultDates();

  if (!societyId) {
    return (
      <Container fluid className="py-4">
        <Alert variant="warning">
          Society information not found. Please select a society.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <div>
            <h2 className="mb-2">
              <BsFileEarmarkPlus className="me-2" />
              Bill Generation
            </h2>
            <p className="text-muted mb-0">
              Generate monthly maintenance bills automatically for all units
            </p>
          </div>
        </Col>
      </Row>

      {/* Preview/Simulation Section */}
      <Card className="mb-4 border-info">
        <Card.Header className="bg-info bg-opacity-10">
          <h5 className="mb-0">
            <BsCalculator className="me-2" />
            Preview Bill Calculation (Simulation)
          </h5>
        </Card.Header>
        <Card.Body>
          <Alert variant="info" className="small mb-3">
            <BsEye className="me-1" />
            <strong>Simulation Mode:</strong> Preview how bills will be calculated for a specific unit 
            before generating bills for your entire society. This helps verify your maintenance rules 
            and rate configurations.
          </Alert>

          <Form onSubmit={handlePreview}>
            <Row className="g-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Select Unit *</Form.Label>
                  <Form.Select
                    value={selectedUnitForPreview}
                    onChange={(e) => {
                      setSelectedUnitForPreview(e.target.value);
                      setPreviewResult(null);
                    }}
                    required
                  >
                    <option value="">Choose a unit...</option>
                    {unitsData?.units.map((unit) => (
                      <option key={unit.unitId} value={unit.unitId}>
                        {unit.unitNumber} 
                        {unit.carpetArea ? ` - ${unit.carpetArea} sq ft` : ''}
                        {unit.unitType ? ` (${unit.unitType})` : ''}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={2}>
                <Form.Group>
                  <Form.Label>Period Start *</Form.Label>
                  <Form.Control
                    type="date"
                    name="previewPeriodStart"
                    defaultValue={defaultDates.periodStart}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={2}>
                <Form.Group>
                  <Form.Label>Period End *</Form.Label>
                  <Form.Control
                    type="date"
                    name="previewPeriodEnd"
                    defaultValue={defaultDates.periodEnd}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group>
                  <Form.Label>Maintenance Setting</Form.Label>
                  <Form.Select name="previewMaintenanceSettingId">
                    <option value="">Default Active Setting</option>
                    {maintenanceSettings?.filter(s => s.isActive).map((setting) => (
                      <option key={setting.maintenanceSettingId} value={setting.maintenanceSettingId}>
                        {setting.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={1} className="d-flex align-items-end">
                <Button
                  variant="info"
                  type="submit"
                  disabled={previewMutation.isPending || !selectedUnitForPreview}
                  className="w-100"
                >
                  {previewMutation.isPending ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <BsEye />
                  )}
                </Button>
              </Col>
            </Row>
          </Form>

          {/* Preview Result */}
          {previewResult && (
            <div className="mt-4">
              <hr />
              <h6 className="mb-3">
                <BsCheck className="text-success me-1" />
                Preview for Unit: <code>{previewResult.unitNumber}</code>
              </h6>

              <Row>
                <Col md={8}>
                  <Card className="mb-3">
                    <Card.Header className="bg-light">
                      <strong>Bill Item Breakdown</strong>
                    </Card.Header>
                    <ListGroup variant="flush">
                      {previewResult.items.map((item, idx) => (
                        <ListGroup.Item key={idx}>
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <strong>{item.itemName}</strong>
                              <div className="small text-muted">
                                {item.itemType}
                                {item.quantity > 1 && ` × ${item.quantity}`}
                                {item.rate && ` @ ₹${item.rate.toLocaleString()}`}
                              </div>
                              {item.taxPercentage && item.taxPercentage > 0 && (
                                <Badge bg="secondary" className="mt-1">
                                  Tax: {item.taxPercentage}% (₹{item.taxAmount?.toLocaleString()})
                                </Badge>
                              )}
                            </div>
                            <div className="text-end">
                              <div className="fw-bold">₹{item.totalAmount.toLocaleString()}</div>
                              {item.taxPercentage && item.taxPercentage > 0 && (
                                <div className="small text-muted">
                                  Base: ₹{item.amount.toLocaleString()}
                                </div>
                              )}
                            </div>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card>
                </Col>

                <Col md={4}>
                  <Card className="bg-primary bg-opacity-10">
                    <Card.Body>
                      <h6 className="mb-3">Bill Summary</h6>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Subtotal:</span>
                        <strong>₹{previewResult.subtotal.toLocaleString()}</strong>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Tax:</span>
                        <strong>₹{previewResult.taxAmount.toLocaleString()}</strong>
                      </div>
                      <hr />
                      <div className="d-flex justify-content-between fs-5">
                        <span className="fw-bold">Total Amount:</span>
                        <strong className="text-primary">
                          ₹{previewResult.totalAmount.toLocaleString()}
                        </strong>
                      </div>
                      <hr />
                      <div className="small text-muted">
                        <div className="mb-1">
                          <strong>Period:</strong><br />
                          {new Date(previewResult.periodStart).toLocaleDateString()} to{' '}
                          {new Date(previewResult.periodEnd).toLocaleDateString()}
                        </div>
                        <div>
                          <strong>Due Date:</strong><br />
                          {new Date(previewResult.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </Card.Body>
      </Card>

      <Row>
        {/* Generation Form */}
        <Col lg={6}>
          <Card className="mb-4">
            <Card.Header>
              <strong>Bill Generation Parameters</strong>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleGenerate}>
                <Row className="g-3">
                  <Col md={12}>
                    <Alert variant="info" className="small">
                      <BsExclamationCircle className="me-1" />
                      Bills will be generated for all active units in your society based on the 
                      selected maintenance setting and period.
                    </Alert>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>
                        <BsCalendar className="me-1" />
                        Billing Period Start *
                      </Form.Label>
                      <Form.Control
                        type="date"
                        name="periodStart"
                        defaultValue={defaultDates.periodStart}
                        required
                      />
                      <Form.Text muted>Start date of the billing period</Form.Text>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>
                        <BsCalendar className="me-1" />
                        Billing Period End *
                      </Form.Label>
                      <Form.Control
                        type="date"
                        name="periodEnd"
                        defaultValue={defaultDates.periodEnd}
                        required
                      />
                      <Form.Text muted>End date of the billing period</Form.Text>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>
                        <BsCalendar className="me-1" />
                        Due Date *
                      </Form.Label>
                      <Form.Control
                        type="date"
                        name="dueDate"
                        defaultValue={defaultDates.dueDate}
                        required
                      />
                      <Form.Text muted>Payment due date for these bills</Form.Text>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>Maintenance Setting</Form.Label>
                      <Form.Select name="maintenanceSettingId">
                        <option value="">Use Default Active Setting</option>
                        {maintenanceSettings?.filter(s => s.isActive).map((setting) => (
                          <option key={setting.maintenanceSettingId} value={setting.maintenanceSettingId}>
                            {setting.name} - {setting.calculationType}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Text muted>Calculation rules to apply</Form.Text>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Check
                      type="checkbox"
                      name="sendNotifications"
                      label="Send email/SMS notifications to residents"
                      defaultChecked
                    />
                  </Col>

                  <Col md={12}>
                    <Form.Check
                      type="checkbox"
                      name="generatePdf"
                      label="Generate PDF invoices"
                      defaultChecked
                    />
                  </Col>

                  <Col md={12}>
                    <hr />
                    <Button
                      variant="primary"
                      type="submit"
                      size="lg"
                      className="w-100"
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Generating Bills...
                        </>
                      ) : (
                        <>
                          <BsPlay className="me-2" />
                          Generate Bills
                        </>
                      )}
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>

          {/* Instructions */}
          <Card className="bg-light">
            <Card.Body>
              <h6 className="mb-3">
                <BsCheck className="me-1" />
                How Bill Generation Works
              </h6>
              <ul className="mb-0 small">
                <li>Bills are generated for all active units in your society</li>
                <li>Calculation is based on the selected maintenance setting</li>
                <li>For "Per Sq Ft" rules, unit area is used from unit details</li>
                <li>Applicable billing rules (parking, water, etc.) are added automatically</li>
                <li>Tax is calculated if configured in billing rules</li>
                <li>Bills are marked as "Generated" and ready to send</li>
                <li>Residents can view and pay bills from their portal</li>
                <li>Late fees will be calculated automatically after grace period</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>

        {/* Results Panel */}
        <Col lg={6}>
          {isGenerating && (
            <Card className="mb-4">
              <Card.Body className="text-center py-5">
                <Spinner animation="border" variant="primary" className="mb-3" style={{ width: '3rem', height: '3rem' }} />
                <h5>Generating Bills...</h5>
                <p className="text-muted mb-3">
                  Please wait while we calculate and create bills for all units
                </p>
                <ProgressBar animated now={100} className="mb-3" />
                <small className="text-muted">This may take a few moments</small>
              </Card.Body>
            </Card>
          )}

          {generationResult && (
            <>
              {/* Summary Card */}
              <Card className="mb-4 border-success">
                <Card.Header className="bg-success text-white">
                  <strong>Generation Complete</strong>
                </Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    <Col xs={6}>
                      <div className="text-center">
                        <div className="fs-1 text-success">
                          <BsCheck />
                        </div>
                        <div className="fs-3 fw-bold">{generationResult.success}</div>
                        <div className="small text-muted">Bills Generated</div>
                      </div>
                    </Col>
                    <Col xs={6}>
                      <div className="text-center">
                        {generationResult.failed > 0 ? (
                          <>
                            <div className="fs-1 text-danger">
                              <BsExclamationCircle />
                            </div>
                            <div className="fs-3 fw-bold text-danger">
                              {generationResult.failed}
                            </div>
                            <div className="small text-muted">Failed</div>
                          </>
                        ) : (
                          <>
                            <div className="fs-1 text-muted">
                              <BsBuildings />
                            </div>
                            <div className="fs-3 fw-bold">{generationResult.total}</div>
                            <div className="small text-muted">Total Units</div>
                          </>
                        )}
                      </div>
                    </Col>
                  </Row>

                  <hr />

                  {/* Summary Details */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Total Amount:</span>
                      <strong>₹{generationResult.summary.totalAmount.toLocaleString()}</strong>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Total Units:</span>
                      <strong>{generationResult.summary.totalUnits}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span>Average Bill:</span>
                      <strong>₹{generationResult.summary.averageBillAmount.toLocaleString()}</strong>
                    </div>
                  </div>

                  {generationResult.success > 0 && (
                    <Alert variant="success" className="mb-0 small">
                      <BsCheck className="me-1" />
                      {generationResult.success} bills created successfully and are now visible to residents.
                    </Alert>
                  )}
                </Card.Body>
              </Card>

              {/* Errors Card */}
              {generationResult.errors && generationResult.errors.length > 0 && (
                <Card className="border-danger">
                  <Card.Header className="bg-danger text-white">
                    <strong>Generation Errors</strong>
                  </Card.Header>
                  <Card.Body>
                    <div className="table-responsive">
                      <Table size="sm" className="mb-0">
                        <thead>
                          <tr>
                            <th>Unit</th>
                            <th>Error</th>
                          </tr>
                        </thead>
                        <tbody>
                          {generationResult.errors.map((error, idx) => (
                            <tr key={idx}>
                              <td>
                                <Badge bg="danger">{error.unitNumber}</Badge>
                              </td>
                              <td className="small text-danger">{error.error}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
              )}
            </>
          )}

          {!isGenerating && !generationResult && (
            <Card className="bg-light">
              <Card.Body className="text-center py-5">
                <BsFileEarmarkPlus className="fs-1 text-muted mb-3" />
                <h5 className="text-muted">No Bills Generated Yet</h5>
                <p className="text-muted mb-0">
                  Fill in the form and click "Generate Bills" to create bills for your society
                </p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
}
