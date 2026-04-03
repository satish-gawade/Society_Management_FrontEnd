import { useState, useRef } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Modal, Badge, Alert } from 'react-bootstrap';
import { BsPencil, BsCheck, BsX, BsCamera, BsTrash, BsShieldLock } from 'react-icons/bs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { profileService } from '@/services';
import type { UpdateProfileRequest } from '../../../api-types';

const ProfilePage = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit mode states
  const [isEditingBasic, setIsEditingBasic] = useState(false);
  const [showMobileOtpModal, setShowMobileOtpModal] = useState(false);
  const [showPhotoUploadModal, setShowPhotoUploadModal] = useState(false);

  // Form data
  const [formData, setFormData] = useState<UpdateProfileRequest>({
    fullName: '',
    email: '',
  });

  // Mobile OTP states
  const [newMobile, setNewMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Photo upload states
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Query: Get profile
  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['user-profile'],
    queryFn: profileService.getProfile,
    refetchInterval: 60000, // Refresh every minute
  });

  // Mutation: Update profile
  const updateProfileMutation = useMutation({
    mutationFn: profileService.updateProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(['user-profile'], data);
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      toast.success('Profile updated successfully');
      setIsEditingBasic(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });

  // Mutation: Upload photo
  const uploadPhotoMutation = useMutation({
    mutationFn: profileService.uploadProfilePhoto,
    onSuccess: (data) => {
      queryClient.setQueryData(['user-profile'], data);
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      // Cache busting: Add timestamp to force reload
      const updatedData = { ...data, profilePhotoUrl: `${data.profilePhotoUrl}?t=${Date.now()}` };
      queryClient.setQueryData(['user-profile'], updatedData);
      toast.success('Profile photo updated successfully');
      setShowPhotoUploadModal(false);
      setSelectedPhoto(null);
      setPhotoPreview(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to upload photo');
    },
  });

  // Mutation: Delete photo
  const deletePhotoMutation = useMutation({
    mutationFn: profileService.deleteProfilePhoto,
    onSuccess: (data) => {
      queryClient.setQueryData(['user-profile'], data);
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      toast.success('Profile photo removed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete photo');
    },
  });

  // Mutation: Request mobile OTP
  const requestMobileOtpMutation = useMutation({
    mutationFn: profileService.requestMobileOtp,
    onSuccess: () => {
      setOtpSent(true);
      setCountdown(60);
      toast.success('OTP sent to your new mobile number');

      // Start countdown
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    },
  });

  // Mutation: Verify mobile OTP
  const verifyMobileOtpMutation = useMutation({
    mutationFn: profileService.verifyAndUpdateMobile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      toast.success('Mobile number updated successfully');
      setShowMobileOtpModal(false);
      setNewMobile('');
      setOtp('');
      setOtpSent(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Invalid OTP or OTP expired');
    },
  });

  // Handlers
  const handleEditBasic = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
      });
    }
    setIsEditingBasic(true);
  };

  const handleCancelEdit = () => {
    setIsEditingBasic(false);
    setFormData({ fullName: '', email: '' });
  };

  const handleSaveBasic = () => {
    if (!formData.fullName) {
      toast.warning('Full name is required');
      return;
    }

    updateProfileMutation.mutate(formData);
  };

  const handleChangeMobile = () => {
    setNewMobile('');
    setOtp('');
    setOtpSent(false);
    setShowMobileOtpModal(true);
  };

  const handleRequestOtp = () => {
    if (!newMobile || newMobile.length !== 10) {
      toast.warning('Please enter a valid 10-digit mobile number');
      return;
    }

    requestMobileOtpMutation.mutate({ newMobile });
  };

  const handleVerifyOtp = () => {
    if (!otp || otp.length !== 6) {
      toast.warning('Please enter a valid 6-digit OTP');
      return;
    }

    verifyMobileOtpMutation.mutate({ newMobile, otp });
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo size must be less than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files are allowed');
      return;
    }

    setSelectedPhoto(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    setShowPhotoUploadModal(true);
  };

  const handleUploadPhoto = () => {
    if (!selectedPhoto) return;
    uploadPhotoMutation.mutate(selectedPhoto);
  };

  const handleDeletePhoto = () => {
    if (window.confirm('Are you sure you want to remove your profile photo?')) {
      deletePhotoMutation.mutate();
    }
  };

  if (isLoadingProfile) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="text-muted mt-3">Loading profile...</p>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container className="py-5">
        <Alert variant="danger">Failed to load profile</Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>My Profile</h2>
          <p className="text-muted">Manage your personal information and settings</p>
        </Col>
      </Row>

      <Row>
        <Col lg={4} className="mb-4">
          {/* Profile Photo Card */}
          <Card>
            <Card.Body className="text-center">
              <div className="mb-3">
                {profile.profilePhotoUrl ? (
                  <img
                    src={`${profile.profilePhotoUrl}?t=${Date.now()}`}
                    alt="Profile"
                    className="rounded-circle"
                    style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto"
                    style={{ width: '150px', height: '150px', fontSize: '48px', fontWeight: 'bold' }}
                  >
                    {profile.fullName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </div>

              <h5 className="mb-1">{profile.fullName}</h5>
              <p className="text-muted mb-3">{profile.email || 'No email'}</p>

              <div className="d-flex gap-2 justify-content-center">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadPhotoMutation.isPending}
                >
                  <BsCamera className="me-1" />
                  {profile.profilePhotoUrl ? 'Change Photo' : 'Upload Photo'}
                </Button>

                {profile.profilePhotoUrl && (
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={handleDeletePhoto}
                    disabled={deletePhotoMutation.isPending}
                  >
                    <BsTrash />
                  </Button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                style={{ display: 'none' }}
              />

              <hr className="my-3" />

              {/* Roles */}
              <div className="text-start">
                <small className="text-muted d-block mb-2">Roles</small>
                <div className="d-flex flex-wrap gap-1">
                  {profile.roles.map((role) => (
                    <Badge key={role} bg="secondary">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          {/* Basic Information Card */}
          <Card className="mb-4">
            <Card.Header className="bg-light d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Basic Information</h5>
              {!isEditingBasic ? (
                <Button variant="outline-primary" size="sm" onClick={handleEditBasic}>
                  <BsPencil className="me-1" />
                  Edit
                </Button>
              ) : (
                <div className="d-flex gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={handleSaveBasic}
                    disabled={updateProfileMutation.isPending}
                  >
                    <BsCheck className="me-1" />
                    Save
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCancelEdit}
                    disabled={updateProfileMutation.isPending}
                  >
                    <BsX className="me-1" />
                    Cancel
                  </Button>
                </div>
              )}
            </Card.Header>
            <Card.Body>
              {!isEditingBasic ? (
                <Row>
                  <Col md={6} className="mb-3">
                    <small className="text-muted">Full Name</small>
                    <div className="fw-semibold">{profile.fullName || 'N/A'}</div>
                  </Col>
                  <Col md={6} className="mb-3">
                    <small className="text-muted">Email</small>
                    <div className="fw-semibold">{profile.email || 'Not provided'}</div>
                  </Col>
                  <Col md={6} className="mb-3">
                    <small className="text-muted">Society</small>
                    <div className="fw-semibold">{profile.societyId || 'N/A'}</div>
                  </Col>
                  <Col md={6} className="mb-3">
                    <small className="text-muted">User ID</small>
                    <div className="fw-semibold">
                      <code>{profile.userId}</code>
                    </div>
                  </Col>
                </Row>
              ) : (
                <Form>
                  <Row>
                    <Col md={6} className="mb-3">
                      <Form.Group>
                        <Form.Label>
                          Full Name <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          maxLength={100}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Group>
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </Form>
              )}
            </Card.Body>
          </Card>

          {/* Security Settings Card */}
          <Card>
            <Card.Header className="bg-light">
              <h5 className="mb-0">
                <BsShieldLock className="me-2" />
                Security Settings
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={8} className="mb-3">
                  <small className="text-muted">Mobile Number</small>
                  <div className="fw-semibold">{profile.mobile || 'Not provided'}</div>
                  <small className="text-muted">Used for OTP authentication</small>
                </Col>
                <Col md={4} className="mb-3 text-end">
                  <Button variant="outline-primary" size="sm" onClick={handleChangeMobile}>
                    Change Mobile
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Mobile OTP Modal */}
      <Modal show={showMobileOtpModal} onHide={() => setShowMobileOtpModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Change Mobile Number</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info" className="small">
            <strong>Note:</strong> You will receive an OTP on your new mobile number for verification.
          </Alert>

          <Form.Group className="mb-3">
            <Form.Label>
              New Mobile Number <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="tel"
              placeholder="Enter 10-digit mobile number"
              value={newMobile}
              onChange={(e) => setNewMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              maxLength={10}
              disabled={otpSent}
            />
          </Form.Group>

          {!otpSent ? (
            <Button
              variant="primary"
              onClick={handleRequestOtp}
              disabled={requestMobileOtpMutation.isPending || !newMobile}
              className="w-100"
            >
              {requestMobileOtpMutation.isPending ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Sending OTP...
                </>
              ) : (
                'Send OTP'
              )}
            </Button>
          ) : (
            <>
              <Form.Group className="mb-3">
                <Form.Label>
                  Enter OTP <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                />
                {countdown > 0 && (
                  <Form.Text className="text-muted">
                    Resend OTP in {countdown}s
                  </Form.Text>
                )}
              </Form.Group>

              <div className="d-flex gap-2">
                <Button
                  variant="primary"
                  onClick={handleVerifyOtp}
                  disabled={verifyMobileOtpMutation.isPending || !otp}
                  className="flex-grow-1"
                >
                  {verifyMobileOtpMutation.isPending ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Verifying...
                    </>
                  ) : (
                    'Verify & Update'
                  )}
                </Button>

                {countdown === 0 && (
                  <Button
                    variant="outline-secondary"
                    onClick={handleRequestOtp}
                    disabled={requestMobileOtpMutation.isPending}
                  >
                    Resend OTP
                  </Button>
                )}
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* Photo Upload Modal */}
      <Modal show={showPhotoUploadModal} onHide={() => setShowPhotoUploadModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Upload Profile Photo</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          {photoPreview && (
            <>
              <img
                src={photoPreview}
                alt="Preview"
                className="rounded-circle mb-3"
                style={{ width: '200px', height: '200px', objectFit: 'cover' }}
              />
              <div className="text-muted small mb-3">
                {selectedPhoto && (
                  <>
                    <div>Size: {(selectedPhoto.size / 1024).toFixed(2)} KB</div>
                    <div>Type: {selectedPhoto.type}</div>
                  </>
                )}
              </div>
            </>
          )}

          <Alert variant="warning" className="small text-start">
            <strong>Requirements:</strong>
            <ul className="mb-0 mt-2">
              <li>Maximum size: 5MB</li>
              <li>Supported formats: JPG, PNG, GIF</li>
              <li>Recommended: Square image (1:1 ratio)</li>
            </ul>
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowPhotoUploadModal(false);
              setSelectedPhoto(null);
              setPhotoPreview(null);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleUploadPhoto}
            disabled={uploadPhotoMutation.isPending || !selectedPhoto}
          >
            {uploadPhotoMutation.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Uploading...
              </>
            ) : (
              'Upload Photo'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ProfilePage;
