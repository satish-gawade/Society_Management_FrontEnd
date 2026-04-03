import { useState } from 'react';
import { Modal, Button, Form, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { BsPersonPlus, BsCalendar, BsClock } from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { visitorService } from '@/services';
import type { CreatePreApprovalRequest } from '../../../api-types';

interface PreApprovalFormProps {
  show: boolean;
  onHide: () => void;
  unitId: string;
  onSuccess?: (preApprovalId: string) => void;
}

const PreApprovalForm = ({ show, onHide, unitId, onSuccess }: PreApprovalFormProps) => {
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<CreatePreApprovalRequest>({
    unitId,
    visitorName: '',
    visitorMobile: '',
    purpose: 'Guest',
    expectedDate: new Date().toISOString().split('T')[0],
    expectedTimeFrom: '',
    expectedTimeTo: '',
    numberOfVisitors: 1,
    vehicleNumber: '',
    validityHours: 24,
  });

  // Mutation: Create pre-approval
  const createMutation = useMutation({
    mutationFn: visitorService.createPreApproval,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['visitor-pre-approvals'] });
      toast.success('Pre-approval created successfully! QR code generated.');
      handleClose();
      if (onSuccess) {
        onSuccess(data.preApprovalId);
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create pre-approval');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.visitorName || !formData.visitorMobile) {
      toast.warning('Please fill all required fields');
      return;
    }

    if (formData.visitorMobile.length !== 10) {
      toast.warning('Mobile number must be 10 digits');
      return;
    }

    createMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof CreatePreApprovalRequest, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleClose = () => {
    setFormData({
      unitId,
      visitorName: '',
      visitorMobile: '',
      purpose: 'Guest',
      expectedDate: new Date().toISOString().split('T')[0],
      expectedTimeFrom: '',
      expectedTimeTo: '',
      numberOfVisitors: 1,
      vehicleNumber: '',
      validityHours: 24,
    });
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title>
          <BsPersonPlus className="me-2" />
          Create Visitor Pre-Approval
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Alert variant="info" className="small mb-3">
            <strong>Note:</strong> A QR code will be generated that you can share with your visitor. 
            They can show this at the gate for quick entry without manual verification.
          </Alert>

          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Visitor Name <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter visitor's full name"
                  value={formData.visitorName}
                  onChange={(e) => handleInputChange('visitorName', e.target.value)}
                  maxLength={100}
                  required
                />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Mobile Number <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={formData.visitorMobile}
                  onChange={(e) =>
                    handleInputChange('visitorMobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  maxLength={10}
                  required
                />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Purpose <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  value={formData.purpose}
                  onChange={(e) => handleInputChange('purpose', e.target.value)}
                  required
                >
                  <option value="Guest">Personal Guest</option>
                  <option value="Delivery">Delivery</option>
                  <option value="ServiceProvider">Service Provider</option>
                  <option value="Contractor">Contractor</option>
                  <option value="Staff">Staff/Helper</option>
                  <option value="Other">Other</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Number of Visitors</Form.Label>
                <Form.Control
                  type="number"
                  value={formData.numberOfVisitors}
                  onChange={(e) => handleInputChange('numberOfVisitors', parseInt(e.target.value) || 1)}
                  min={1}
                  max={20}
                />
              </Form.Group>
            </Col>

            <Col md={12}>
              <hr />
              <h6 className="mb-3">
                <BsCalendar className="me-2" />
                Expected Visit Details
              </h6>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label>
                  Expected Date <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="date"
                  value={formData.expectedDate}
                  onChange={(e) => handleInputChange('expectedDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label>
                  <BsClock className="me-1" />
                  Time From
                </Form.Label>
                <Form.Control
                  type="time"
                  value={formData.expectedTimeFrom}
                  onChange={(e) => handleInputChange('expectedTimeFrom', e.target.value)}
                />
                <Form.Text muted>Optional</Form.Text>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label>
                  <BsClock className="me-1" />
                  Time To
                </Form.Label>
                <Form.Control
                  type="time"
                  value={formData.expectedTimeTo}
                  onChange={(e) => handleInputChange('expectedTimeTo', e.target.value)}
                />
                <Form.Text muted>Optional</Form.Text>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Vehicle Number</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g., MH12AB1234"
                  value={formData.vehicleNumber}
                  onChange={(e) =>
                    handleInputChange('vehicleNumber', e.target.value.toUpperCase())
                  }
                  maxLength={15}
                />
                <Form.Text muted>Optional - if visitor is arriving by vehicle</Form.Text>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>QR Code Validity (Hours)</Form.Label>
                <Form.Select
                  value={formData.validityHours}
                  onChange={(e) => handleInputChange('validityHours', parseInt(e.target.value))}
                >
                  <option value={6}>6 Hours</option>
                  <option value={12}>12 Hours</option>
                  <option value={24}>24 Hours (1 Day)</option>
                  <option value={48}>48 Hours (2 Days)</option>
                  <option value={72}>72 Hours (3 Days)</option>
                  <option value={168}>1 Week</option>
                </Form.Select>
                <Form.Text muted>How long the QR code will remain valid</Form.Text>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Creating...
              </>
            ) : (
              <>
                <BsPersonPlus className="me-2" />
                Create Pre-Approval
              </>
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default PreApprovalForm;
