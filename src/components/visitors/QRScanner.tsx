import { useEffect, useRef, useState } from 'react';
import { Modal, Button, Alert, Spinner } from 'react-bootstrap';
import { BsQrCodeScan, BsXCircle } from 'react-icons/bs';
// @ts-ignore - html5-qrcode package needs to be installed: npm install html5-qrcode
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerProps {
  show: boolean;
  onHide: () => void;
  onScanSuccess: (qrCode: string) => void;
  onScanError?: (error: string) => void;
}

const QRScanner = ({ show, onHide, onScanSuccess, onScanError }: QRScannerProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const qrReaderDivId = 'qr-reader';

  useEffect(() => {
    if (show) {
      startScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [show]);

  const startScanner = async () => {
    try {
      setError(null);
      setIsScanning(true);

      // Check camera permission
      if (navigator.permissions) {
        const permissionStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
        setCameraPermission(permissionStatus.state);

        if (permissionStatus.state === 'denied') {
          setError('Camera access denied. Please enable camera permissions in your browser settings.');
          setIsScanning(false);
          return;
        }
      }

      const html5QrCode = new Html5Qrcode(qrReaderDivId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' }, // Use back camera on mobile
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText: string) => {
          // Success callback
          onScanSuccess(decodedText);
          stopScanner();
          onHide();
        },
        (errorMessage: string) => {
          // Error callback (usually just no QR found in frame - ignore)
          // Only log actual errors
          if (errorMessage.includes('NotFoundException') === false) {
            console.warn('QR scan error:', errorMessage);
          }
        }
      );

      setCameraPermission('granted');
    } catch (err: any) {
      console.error('Failed to start QR scanner:', err);
      const errorMsg = err.message || 'Failed to access camera. Please check permissions.';
      setError(errorMsg);
      if (onScanError) {
        onScanError(errorMsg);
      }
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
        scannerRef.current = null;
      } catch (err) {
        console.error('Failed to stop scanner:', err);
      }
    }
    setIsScanning(false);
  };

  const handleClose = () => {
    stopScanner();
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center gap-2">
          <BsQrCodeScan />
          Scan QR Code
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-4">
        {error && (
          <Alert variant="danger" className="d-flex align-items-center gap-2">
            <BsXCircle size={24} />
            <div>
              <strong>Error:</strong> {error}
              {cameraPermission === 'denied' && (
                <div className="mt-2 small">
                  <strong>How to enable camera:</strong>
                  <ol className="mb-0 mt-1">
                    <li>Click the lock icon in your browser's address bar</li>
                    <li>Find "Camera" permissions</li>
                    <li>Select "Allow"</li>
                    <li>Refresh this page</li>
                  </ol>
                </div>
              )}
            </div>
          </Alert>
        )}

        {!error && isScanning && (
          <div className="text-center mb-3">
            <Spinner animation="border" variant="primary" size="sm" className="me-2" />
            <span className="text-muted">Initializing camera...</span>
          </div>
        )}

        {/* QR Reader Container */}
        <div 
          id={qrReaderDivId} 
          style={{ 
            width: '100%',
            maxWidth: '500px',
            margin: '0 auto',
            borderRadius: '8px',
            overflow: 'hidden'
          }}
        />

        {!error && (
          <div className="text-center mt-3">
            <p className="text-muted small mb-0">
              <BsQrCodeScan className="me-1" />
              Position the QR code within the frame to scan
            </p>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        {error && cameraPermission === 'denied' && (
          <Button variant="primary" onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default QRScanner;
