import { useState, useRef } from 'react';
import { Modal, Button, Form, Row, Col, Alert, Spinner, Badge, ListGroup } from 'react-bootstrap';
import { BsTrash, BsFileEarmark, BsExclamationTriangle } from 'react-icons/bs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { complaintService } from '@/services';
import type { CreateComplaintRequest, ComplaintCategory } from '../../../api-types';

interface ComplaintFormProps {
  show: boolean;
  onHide: () => void;
  unitId?: string;
  onSuccess?: () => void;
}

const ComplaintForm = ({ show, onHide, unitId, onSuccess }: ComplaintFormProps) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<CreateComplaintRequest>({
    categoryId: '',
    subject: '',
    description: '',
    urgency: 'Medium',
    location: '',
    unitId: unitId || '',
    attachments: [],
  });

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // Query: Get categories
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
  } = useQuery<ComplaintCategory[]>({
    queryKey: ['complaint-categories'],
    queryFn: complaintService.getCategories,
    enabled: show,
  });

  // Mutation: Create complaint
  const createMutation = useMutation({
    mutationFn: complaintService.createComplaint,
    onSuccess: async (complaint) => {
      // Upload attachments if any
      if (selectedFiles.length > 0) {
        for (const file of selectedFiles) {
          try {
            await complaintService.uploadAttachment(complaint.complaintId, file);
          } catch (error) {
            console.error('Failed to upload attachment:', file.name, error);
            toast.warning(`Failed to upload ${file.name}`);
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      toast.success('Complaint created successfully!');
      if (onSuccess) {
        onSuccess();
      }
      handleClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create complaint');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.categoryId || !formData.subject || !formData.description) {
      toast.warning('Please fill all required fields');
      return;
    }

    createMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof CreateComplaintRequest, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate file size (max 10MB per file)
    const invalidFiles = files.filter((f) => f.size > 10 * 1024 * 1024);
    if (invalidFiles.length > 0) {
      toast.error(`Some files exceed 10MB limit: ${invalidFiles.map((f) => f.name).join(', ')}`);
      return;
    }

    // Validate file type (images and videos only)
    const invalidTypes = files.filter(
      (f) => !f.type.startsWith('image/') && !f.type.startsWith('video/')
    );
    if (invalidTypes.length > 0) {
      toast.error(`Only images and videos are allowed: ${invalidTypes.map((f) => f.name).join(', ')}`);
      return;
    }

    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    setFormData({
      categoryId: '',
      subject: '',
      description: '',
      urgency: 'Medium',
      location: '',
      unitId: unitId || '',
      attachments: [],
    });
    setSelectedFiles([]);
    onHide();
  };

  const getFileSizeDisplay = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" backdrop="static">
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title>Raise a Complaint</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Category *</Form.Label>
                {isLoadingCategories ? (
                  <div className="text-muted">
                    <Spinner animation="border" size="sm" className="me-2" />
                    Loading categories...
                  </div>
                ) : (
                  <Form.Select
                    value={formData.categoryId}
                    onChange={(e) => handleInputChange('categoryId', e.target.value)}
                    required
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map((cat) => (
                      <option key={cat.categoryId} value={cat.categoryId}>
                        {cat.name}
                      </option>
                    ))}
                  </Form.Select>
                )}
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Urgency *</Form.Label>
                <Form.Select
                  value={formData.urgency}
                  onChange={(e) => handleInputChange('urgency', e.target.value)}
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Subject *</Form.Label>
            <Form.Control
              type="text"
              value={formData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              required
              placeholder="Brief summary of the issue"
              maxLength={200}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description *</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
              placeholder="Detailed description of the issue..."
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              placeholder="e.g., Ground Floor, Parking Area, etc."
            />
          </Form.Group>

          {/* File Attachments */}
          <Form.Group className="mb-3">
            <Form.Label>Attachments (Images/Videos)</Form.Label>
            <div className="d-grid">
              <Button
                variant="outline-secondary"
                onClick={() => fileInputRef.current?.click()}
                className="mb-2"
              >
                <BsFileEarmark className="me-2" />
                Add Files (Max 10MB each)
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />

            {selectedFiles.length > 0 && (
              <ListGroup className="mt-2">
                {selectedFiles.map((file, index) => (
                  <ListGroup.Item
                    key={index}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <BsFileEarmark className="me-2" />
                      <span className="fw-semibold">{file.name}</span>
                      <Badge bg="secondary" className="ms-2">
                        {getFileSizeDisplay(file.size)}
                      </Badge>
                      {file.type.startsWith('image/') && (
                        <Badge bg="info" className="ms-1">Image</Badge>
                      )}
                      {file.type.startsWith('video/') && (
                        <Badge bg="warning" text="dark" className="ms-1">Video</Badge>
                      )}
                    </div>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => removeFile(index)}
                      disabled={createMutation.isPending}
                    >
                      <BsTrash />
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}

            <Form.Text className="text-muted">
              You can attach images or videos to help explain the issue
            </Form.Text>
          </Form.Group>

          {formData.urgency === 'Critical' && (
            <Alert variant="warning" className="d-flex align-items-center gap-2">
              <BsExclamationTriangle size={24} />
              <div>
                <strong>Critical Urgency:</strong> This complaint will be escalated to management immediately.
              </div>
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={createMutation.isPending || isLoadingCategories}>
            {createMutation.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Creating...
              </>
            ) : (
              'Submit Complaint'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ComplaintForm;
