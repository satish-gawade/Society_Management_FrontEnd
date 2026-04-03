import { useState, useRef } from 'react';
import { Modal, Button, Form, Row, Col, Alert, Spinner, Image } from 'react-bootstrap';
import { BsCamera, BsTrash, BsCheckCircle } from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { visitorService } from '@/services';
import type { VisitorEntryRequest } from '../../../api-types';
import { offlineQueueManager } from '@/utils/offlineQueueManager';

interface VisitorEntryFormProps {
  show: boolean;
  onHide: () => void;
  preApprovalId?: string;
  prefilledData?: Partial<VisitorEntryRequest>;
}

const VisitorEntryForm = ({ show, onHide, preApprovalId, prefilledData }: VisitorEntryFormProps) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const [formData, setFormData] = useState<VisitorEntryRequest>({
    visitorName: prefilledData?.visitorName || '',
    visitorMobile: prefilledData?.visitorMobile || '',
    visitorEmail: prefilledData?.visitorEmail || '',
    visitorType: prefilledData?.visitorType || 'Guest',
    unitId: prefilledData?.unitId || '',
    purposeOfVisit: prefilledData?.purposeOfVisit || '',
    numberOfVisitors: prefilledData?.numberOfVisitors || 1,
    vehicleNumber: prefilledData?.vehicleNumber || '',
    photoBase64: prefilledData?.photoBase64 || '',
    idProofType: prefilledData?.idProofType,
    idProofNumber: prefilledData?.idProofNumber || '',
    preApprovalId,
  });

  const [photoPreview, setPhotoPreview] = useState<string>('');

  // Mutation: Register visitor
  const registerMutation = useMutation({
    mutationFn: visitorService.registerVisitor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
      toast.success('Visitor registered successfully!');
      handleClose();
    },
    onError: (error: any) => {
      // If offline, add to queue
      if (!navigator.onLine) {
        offlineQueueManager.addToQueue({
          action: 'CHECK_IN',
          data: formData,
          timestamp: new Date().toISOString(),
        });
        toast.info('Offline mode: Visitor added to sync queue');
        handleClose();
      } else {
        toast.error(error.response?.data?.message || 'Failed to register visitor');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.visitorName || !formData.visitorMobile || !formData.unitId) {
      toast.warning('Please fill all required fields');
      return;
    }

    registerMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof VisitorEntryRequest, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleClose = () => {
    stopCamera();
    resetForm();
    onHide();
  };

  const resetForm = () => {
    setFormData({
      visitorName: '',
      visitorMobile: '',
      visitorEmail: '',
      visitorType: 'Guest',
      unitId: '',
      purposeOfVisit: '',
      numberOfVisitors: 1,
      vehicleNumber: '',
      photoBase64: '',
      idProofType: undefined,
      idProofNumber: '',
      preApprovalId,
    });
    setPhotoPreview('');
  };

  // Camera functions
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
      });
      setStream(mediaStream);
      setShowCamera(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Failed to access camera:', error);
      toast.error('Failed to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const photoBase64 = canvas.toDataURL('image/jpeg', 0.8);
        setPhotoPreview(photoBase64);
        setFormData({ ...formData, photoBase64 });
        stopCamera();
        toast.success('Photo captured!');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPhotoPreview(base64);
        setFormData({ ...formData, photoBase64: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoPreview('');
    setFormData({ ...formData, photoBase64: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" backdrop="static">
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title>Register Visitor</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {!navigator.onLine && (
            <Alert variant="warning" className="mb-3">
              <strong>Offline Mode:</strong> Visitor will be added to sync queue
            </Alert>
          )}

          <Row>
            <Col md={8}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Visitor Name *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.visitorName}
                      onChange={(e) => handleInputChange('visitorName', e.target.value)}
                      required
                      placeholder="Enter full name"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mobile Number *</Form.Label>
                    <Form.Control
                      type="tel"
                      value={formData.visitorMobile}
                      onChange={(e) => handleInputChange('visitorMobile', e.target.value)}
                      required
                      placeholder="10-digit mobile"
                      maxLength={10}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={formData.visitorEmail}
                      onChange={(e) => handleInputChange('visitorEmail', e.target.value)}
                      placeholder="email@example.com"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Visitor Type *</Form.Label>
                    <Form.Select
                      value={formData.visitorType}
                      onChange={(e) => handleInputChange('visitorType', e.target.value)}
                      required
                    >
                      <option value="Guest">Guest</option>
                      <option value="Delivery">Delivery</option>
                      <option value="ServiceProvider">Service Provider</option>
                      <option value="Contractor">Contractor</option>
                      <option value="Staff">Staff</option>
                      <option value="Other">Other</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Unit Number *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.unitId}
                      onChange={(e) => handleInputChange('unitId', e.target.value)}
                      required
                      placeholder="e.g., A-101"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Number of Visitors</Form.Label>
                    <Form.Control
                      type="number"
                      value={formData.numberOfVisitors}
                      onChange={(e) => handleInputChange('numberOfVisitors', parseInt(e.target.value, 10))}
                      min={1}
                      max={10}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Purpose of Visit *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={formData.purposeOfVisit}
                  onChange={(e) => handleInputChange('purposeOfVisit', e.target.value)}
                  required
                  placeholder="Brief description"
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Vehicle Number</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.vehicleNumber}
                      onChange={(e) => handleInputChange('vehicleNumber', e.target.value.toUpperCase())}
                      placeholder="e.g., MH12AB1234"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>ID Proof Type</Form.Label>
                    <Form.Select
                      value={formData.idProofType || ''}
                      onChange={(e) => handleInputChange('idProofType', e.target.value || undefined)}
                    >
                      <option value="">-- Select --</option>
                      <option value="Aadhaar">Aadhaar</option>
                      <option value="PAN">PAN</option>
                      <option value="DrivingLicense">Driving License</option>
                      <option value="Passport">Passport</option>
                      <option value="VoterID">Voter ID</option>
                      <option value="Other">Other</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              {formData.idProofType && (
                <Form.Group className="mb-3">
                  <Form.Label>ID Proof Number</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.idProofNumber}
                    onChange={(e) => handleInputChange('idProofNumber', e.target.value)}
                    placeholder="Enter ID number"
                  />
                </Form.Group>
              )}
            </Col>

            {/* Photo Capture Column */}
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Visitor Photo</Form.Label>

                {!photoPreview && !showCamera && (
                  <div className="d-grid gap-2">
                    <Button variant="outline-primary" onClick={startCamera} size="sm">
                      <BsCamera className="me-2" />
                      Take Photo
                    </Button>
                    <Button
                      variant="outline-secondary"
                      onClick={() => fileInputRef.current?.click()}
                      size="sm"
                    >
                      Upload Photo
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                  </div>
                )}

                {showCamera && (
                  <div>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      style={{
                        width: '100%',
                        borderRadius: '8px',
                        border: '2px solid #dee2e6',
                      }}
                    />
                    <div className="d-grid gap-2 mt-2">
                      <Button variant="success" onClick={capturePhoto} size="sm">
                        <BsCheckCircle className="me-2" />
                        Capture
                      </Button>
                      <Button variant="secondary" onClick={stopCamera} size="sm">
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {photoPreview && !showCamera && (
                  <div>
                    <Image
                      src={photoPreview}
                      rounded
                      style={{
                        width: '100%',
                        border: '2px solid #dee2e6',
                      }}
                    />
                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="mt-2 w-100"
                      onClick={removePhoto}
                    >
                      <BsTrash className="me-2" />
                      Remove Photo
                    </Button>
                  </div>
                )}
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Registering...
              </>
            ) : (
              'Register Visitor'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default VisitorEntryForm;
