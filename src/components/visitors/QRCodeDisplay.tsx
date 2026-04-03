import { useState, useEffect } from 'react';
import { Modal, Button, Card, Row, Col, Spinner, Alert, Badge } from 'react-bootstrap';
import { BsQrCode, BsShare, BsDownload, BsClock, BsCheckCircle } from 'react-icons/bs';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { visitorService } from '@/services';
// @ts-ignore - qrcode package needs to be installed: npm install qrcode @types/qrcode
import QRCode from 'qrcode';

interface QRCodeDisplayProps {
  show: boolean;
  onHide: () => void;
  preApprovalId: string;
}

const QRCodeDisplay = ({ show, onHide, preApprovalId }: QRCodeDisplayProps) => {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  // Query: Get pre-approval details
  const { data: preApproval, isLoading } = useQuery({
    queryKey: ['visitor-pre-approval', preApprovalId],
    queryFn: () => visitorService.getPreApprovalById(preApprovalId),
    enabled: !!preApprovalId && show,
  });

  // Generate QR code when data is available
  useEffect(() => {
    if (preApproval?.qrCode) {
      QRCode.toDataURL(preApproval.qrCode, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      })
        .then((url: string) => setQrCodeDataUrl(url))
        .catch((err: Error) => {
          console.error('QR Code generation error:', err);
          toast.error('Failed to generate QR code');
        });
    }
  }, [preApproval]);

  const handleShare = async () => {
    if (!preApproval || !qrCodeDataUrl) return;

    try {
      // Check if Web Share API is supported
      if (navigator.share && navigator.canShare) {
        // Convert data URL to blob
        const response = await fetch(qrCodeDataUrl);
        const blob = await response.blob();
        const file = new File([blob], 'visitor-qr-code.png', { type: 'image/png' });

        const shareData = {
          title: 'Visitor Pre-Approval',
          text: `Pre-approval for ${preApproval.visitorName} on ${new Date(
            preApproval.expectedDate
          ).toLocaleDateString()}. Show this QR code at the gate for quick entry.`,
          files: [file],
        };

        if (navigator.canShare(shareData)) {
          await navigator.share(shareData);
          toast.success('QR code shared successfully');
        } else {
          // Fallback if files can't be shared
          const shareDataNoFile = {
            title: shareData.title,
            text: `${shareData.text}\n\nQR Code: ${preApproval.qrCode}`,
          };
          await navigator.share(shareDataNoFile);
          toast.success('Pre-approval details shared');
        }
      } else {
        // Fallback: Copy QR code to clipboard
        handleCopyCode();
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Share failed:', error);
        toast.error('Failed to share. QR code copied to clipboard instead.');
        handleCopyCode();
      }
    }
  };

  const handleCopyCode = () => {
    if (preApproval?.qrCode) {
      navigator.clipboard.writeText(preApproval.qrCode);
      toast.success('QR code text copied to clipboard');
    }
  };

  const handleDownload = () => {
    if (!qrCodeDataUrl) return;

    const link = document.createElement('a');
    link.href = qrCodeDataUrl;
    link.download = `visitor-qr-${preApproval?.visitorName.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('QR code downloaded');
  };

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: string } = {
      Active: 'success',
      Used: 'secondary',
      Expired: 'danger',
      Cancelled: 'warning',
    };
    return variants[status] || 'secondary';
  };

  const isExpired = preApproval ? new Date(preApproval.expiresAt) < new Date() : false;

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton className="bg-success text-white">
        <Modal.Title>
          <BsQrCode className="me-2" />
          Visitor Pre-Approval QR Code
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isLoading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="text-muted mt-3">Loading pre-approval details...</p>
          </div>
        ) : !preApproval ? (
          <Alert variant="danger">Failed to load pre-approval details</Alert>
        ) : (
          <>
            <Alert variant="success" className="mb-3">
              <BsCheckCircle className="me-2" />
              <strong>Pre-approval created successfully!</strong> Share this QR code with your visitor.
            </Alert>

            <Row>
              <Col md={6}>
                {/* QR Code Display */}
                <Card className="text-center mb-3">
                  <Card.Body>
                    {qrCodeDataUrl ? (
                      <>
                        <img
                          src={qrCodeDataUrl}
                          alt="Visitor QR Code"
                          className="img-fluid mb-3"
                          style={{ maxWidth: '300px' }}
                        />
                        <div className="d-flex gap-2 justify-content-center">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={handleShare}
                            title="Share via OS share sheet"
                          >
                            <BsShare className="me-1" />
                            Share
                          </Button>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={handleDownload}
                            title="Download QR code"
                          >
                            <BsDownload className="me-1" />
                            Download
                          </Button>
                        </div>
                      </>
                    ) : (
                      <Spinner animation="border" variant="primary" />
                    )}
                  </Card.Body>
                </Card>
              </Col>

              <Col md={6}>
                {/* Visitor Details */}
                <Card>
                  <Card.Header className="bg-light">
                    <strong>Visitor Details</strong>
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-3">
                      <small className="text-muted">Visitor Name</small>
                      <div className="fw-semibold">{preApproval.visitorName}</div>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted">Mobile Number</small>
                      <div className="fw-semibold">{preApproval.visitorMobile}</div>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted">Purpose of Visit</small>
                      <div className="fw-semibold">{preApproval.purpose}</div>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted">Expected Date</small>
                      <div className="fw-semibold">
                        {new Date(preApproval.expectedDate).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>

                    {preApproval.expectedTimeFrom && (
                      <div className="mb-3">
                        <small className="text-muted">Expected Time</small>
                        <div className="fw-semibold">
                          {preApproval.expectedTimeFrom}
                          {preApproval.expectedTimeTo && ` - ${preApproval.expectedTimeTo}`}
                        </div>
                      </div>
                    )}

                    <div className="mb-3">
                      <small className="text-muted">Number of Visitors</small>
                      <div className="fw-semibold">{preApproval.numberOfVisitors}</div>
                    </div>

                    {preApproval.vehicleNumber && (
                      <div className="mb-3">
                        <small className="text-muted">Vehicle Number</small>
                        <div className="fw-semibold">{preApproval.vehicleNumber}</div>
                      </div>
                    )}

                    <hr />

                    <div className="mb-2">
                      <small className="text-muted">
                        <BsClock className="me-1" />
                        Valid Until
                      </small>
                      <div className={`fw-semibold ${isExpired ? 'text-danger' : ''}`}>
                        {new Date(preApproval.expiresAt).toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div>
                      <small className="text-muted">Status</small>
                      <div>
                        <Badge bg={getStatusBadge(preApproval.status)}>
                          {isExpired ? 'Expired' : preApproval.status}
                        </Badge>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <Alert variant="info" className="mt-3 small mb-0">
              <strong>Instructions for visitor:</strong>
              <ul className="mb-0 mt-2">
                <li>Show this QR code to the security guard at the gate</li>
                <li>The guard will scan it for quick verification</li>
                <li>Valid ID proof may be required for verification</li>
                <li>This pass is valid only for the date and time mentioned above</li>
              </ul>
            </Alert>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default QRCodeDisplay;
