import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Badge,
  Spinner,
  Alert,
  Modal,
  Form,
} from 'react-bootstrap';
import {
  BsGear,
  BsPlus,
  BsPencil,
  BsTrash,
  BsCheck,
  BsX,
} from 'react-icons/bs';
import { toast } from 'react-toastify';
import { adminBillingService } from '@/services';
import type { MaintenanceSetting } from '../../../api-types';
import { useAuth } from '@/hooks/useAuth';

export default function MaintenanceRulesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingSetting, setEditingSetting] = useState<MaintenanceSetting | null>(null);

  const societyId = user?.societyId || '';

  // Fetch maintenance settings
  const {
    data: settings,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['maintenance-settings', societyId],
    queryFn: () => adminBillingService.getMaintenanceSettings(societyId),
    enabled: !!societyId,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: adminBillingService.createMaintenanceSetting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-settings'] });
      toast.success('Maintenance setting created successfully');
      setShowModal(false);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create setting: ${error.message}`);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      adminBillingService.updateMaintenanceSetting(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-settings'] });
      toast.success('Maintenance setting updated successfully');
      setShowModal(false);
      setEditingSetting(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update setting: ${error.message}`);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: adminBillingService.deleteMaintenanceSetting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-settings'] });
      toast.success('Maintenance setting deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete setting: ${error.message}`);
    },
  });

  const handleAdd = () => {
    setEditingSetting(null);
    setShowModal(true);
  };

  const handleEdit = (setting: MaintenanceSetting) => {
    setEditingSetting(setting);
    setShowModal(true);
  };

  const handleDelete = (settingId: string) => {
    if (window.confirm('Are you sure you want to delete this maintenance setting?')) {
      deleteMutation.mutate(settingId);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      societyId,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      calculationType: formData.get('calculationType') as any,
      baseAmount: parseFloat(formData.get('baseAmount') as string),
      ratePerSqFt: formData.get('ratePerSqFt') ? parseFloat(formData.get('ratePerSqFt') as string) : undefined,
      effectiveFrom: formData.get('effectiveFrom') as string,
      effectiveTo: formData.get('effectiveTo') as string || undefined,
      billingCycleDay: parseInt(formData.get('billingCycleDay') as string),
      dueDayOfMonth: parseInt(formData.get('dueDayOfMonth') as string),
      lateFeeType: formData.get('lateFeeType') as any,
      lateFeeAmount: formData.get('lateFeeAmount') ? parseFloat(formData.get('lateFeeAmount') as string) : undefined,
      lateFeePercentage: formData.get('lateFeePercentage') ? parseFloat(formData.get('lateFeePercentage') as string) : undefined,
      gracePeriodDays: parseInt(formData.get('gracePeriodDays') as string),
    };

    if (editingSetting) {
      updateMutation.mutate({ id: editingSetting.maintenanceSettingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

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
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-2">
                <BsGear className="me-2" />
                Maintenance Rules Configuration
              </h2>
              <p className="text-muted mb-0">
                Configure billing rules and maintenance settings for your society
              </p>
            </div>
            <Button variant="primary" onClick={handleAdd}>
              <BsPlus className="me-1" />
              Add New Rule
            </Button>
          </div>
        </Col>
      </Row>

      {/* Settings Table */}
      <Card>
        <Card.Body>
          {isLoading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading maintenance settings...</p>
            </div>
          )}

          {error && (
            <Alert variant="danger">
              <strong>Error loading settings:</strong>{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </Alert>
          )}

          {!isLoading && !error && settings && (
            <>
              {settings.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <BsGear className="fs-1 mb-3 opacity-50" />
                  <p>No maintenance settings configured yet.</p>
                  <Button variant="primary" onClick={handleAdd}>
                    Add First Setting
                  </Button>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Calculation Type</th>
                        <th>Base Amount</th>
                        <th>Rate/Sq Ft</th>
                        <th>Billing Cycle</th>
                        <th>Due Day</th>
                        <th>Late Fee</th>
                        <th>Grace Period</th>
                        <th>Effective Period</th>
                        <th>Status</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {settings.map((setting) => (
                        <tr key={setting.maintenanceSettingId}>
                          <td>
                            <strong>{setting.name}</strong>
                            {setting.description && (
                              <div className="small text-muted">
                                {setting.description}
                              </div>
                            )}
                          </td>
                          <td>
                            <Badge bg="info" className="text-dark">
                              {setting.calculationType}
                            </Badge>
                          </td>
                          <td>₹{setting.baseAmount.toLocaleString()}</td>
                          <td>
                            {setting.ratePerSqFt
                              ? `₹${setting.ratePerSqFt}/sq ft`
                              : '-'}
                          </td>
                          <td>Day {setting.billingCycleDay}</td>
                          <td>Day {setting.dueDayOfMonth}</td>
                          <td>
                            {setting.lateFeeType === 'None' ? (
                              <span className="text-muted">None</span>
                            ) : setting.lateFeeType === 'Fixed' ? (
                              `₹${setting.lateFeeAmount}`
                            ) : (
                              `${setting.lateFeePercentage}%`
                            )}
                          </td>
                          <td>{setting.gracePeriodDays} days</td>
                          <td>
                            <div className="small">
                              {new Date(setting.effectiveFrom).toLocaleDateString()}
                              {setting.effectiveTo && (
                                <>
                                  {' to '}
                                  {new Date(setting.effectiveTo).toLocaleDateString()}
                                </>
                              )}
                            </div>
                          </td>
                          <td>
                            <Badge bg={setting.isActive ? 'success' : 'secondary'}>
                              {setting.isActive ? (
                                <>
                                  <BsCheck className="me-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <BsX className="me-1" />
                                  Inactive
                                </>
                              )}
                            </Badge>
                          </td>
                          <td className="text-center">
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 me-2"
                              onClick={() => handleEdit(setting)}
                              title="Edit"
                            >
                              <BsPencil />
                            </Button>
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 text-danger"
                              onClick={() => handleDelete(setting.maintenanceSettingId)}
                              title="Delete"
                            >
                              <BsTrash />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editingSetting ? 'Edit Maintenance Setting' : 'Add Maintenance Setting'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    defaultValue={editingSetting?.name}
                    required
                    placeholder="e.g., Monthly Maintenance 2026"
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group>
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="description"
                    rows={2}
                    defaultValue={editingSetting?.description}
                    placeholder="Optional description"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Calculation Type *</Form.Label>
                  <Form.Select
                    name="calculationType"
                    defaultValue={editingSetting?.calculationType}
                    required
                  >
                    <option value="Fixed">Fixed Amount</option>
                    <option value="PerSqFt">Per Square Foot</option>
                    <option value="Slab">Slab-based</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Base Amount (₹) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="baseAmount"
                    defaultValue={editingSetting?.baseAmount}
                    required
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Rate per Sq Ft (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    name="ratePerSqFt"
                    defaultValue={editingSetting?.ratePerSqFt}
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Billing Cycle Day *</Form.Label>
                  <Form.Control
                    type="number"
                    name="billingCycleDay"
                    defaultValue={editingSetting?.billingCycleDay || 1}
                    required
                    min="1"
                    max="28"
                  />
                  <Form.Text muted>Day of month to generate bills (1-28)</Form.Text>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Due Day of Month *</Form.Label>
                  <Form.Control
                    type="number"
                    name="dueDayOfMonth"
                    defaultValue={editingSetting?.dueDayOfMonth || 10}
                    required
                    min="1"
                    max="28"
                  />
                  <Form.Text muted>Day when payment is due (1-28)</Form.Text>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Late Fee Type *</Form.Label>
                  <Form.Select
                    name="lateFeeType"
                    defaultValue={editingSetting?.lateFeeType || 'None'}
                    required
                  >
                    <option value="None">No Late Fee</option>
                    <option value="Fixed">Fixed Amount</option>
                    <option value="Percentage">Percentage</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Late Fee Amount (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    name="lateFeeAmount"
                    defaultValue={editingSetting?.lateFeeAmount}
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Late Fee Percentage (%)</Form.Label>
                  <Form.Control
                    type="number"
                    name="lateFeePercentage"
                    defaultValue={editingSetting?.lateFeePercentage}
                    min="0"
                    max="100"
                    step="0.01"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Grace Period (Days) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="gracePeriodDays"
                    defaultValue={editingSetting?.gracePeriodDays || 0}
                    required
                    min="0"
                  />
                  <Form.Text muted>Days after due date before late fee applies</Form.Text>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Effective From *</Form.Label>
                  <Form.Control
                    type="date"
                    name="effectiveFrom"
                    defaultValue={
                      editingSetting?.effectiveFrom?.split('T')[0] ||
                      new Date().toISOString().split('T')[0]
                    }
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label>Effective To</Form.Label>
                  <Form.Control
                    type="date"
                    name="effectiveTo"
                    defaultValue={editingSetting?.effectiveTo?.split('T')[0]}
                  />
                  <Form.Text muted>Leave empty for no expiry</Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Saving...
                </>
              ) : editingSetting ? (
                'Update Setting'
              ) : (
                'Create Setting'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
