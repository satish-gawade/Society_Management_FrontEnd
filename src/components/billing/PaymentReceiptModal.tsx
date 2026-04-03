import { useState } from 'react';
import { Modal, Button, Row, Col, Table, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { BsDownload, BsPrinter, BsCheckCircleFill } from 'react-icons/bs';
import { billService } from '@/services';
import type { PaymentReceipt } from '@/services/billService';

interface PaymentReceiptModalProps {
  show: boolean;
  onHide: () => void;
  paymentId: string | null;
}

const PaymentReceiptModal = ({ show, onHide, paymentId }: PaymentReceiptModalProps) => {
  const [isDownloading, setIsDownloading] = useState(false);

  // Query: Fetch receipt data
  const {
    data: receipt,
    isLoading,
    error,
  } = useQuery<PaymentReceipt>({
    queryKey: ['payment-receipt', paymentId],
    queryFn: () => billService.getPaymentReceipt(paymentId!),
    enabled: !!paymentId && show,
  });

  const handleDownloadPdf = async () => {
    if (!paymentId) return;

    try {
      setIsDownloading(true);
      const blob = await billService.downloadReceiptPdf(paymentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt-${receipt?.receiptNumber || paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download receipt PDF:', error);
      alert('Failed to download receipt. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton className="bg-success text-white">
        <Modal.Title className="d-flex align-items-center gap-2">
          <BsCheckCircleFill />
          Payment Receipt
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-4">
        {isLoading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <p className="mt-2 text-muted">Loading receipt...</p>
          </div>
        )}

        {error && (
          <Alert variant="danger">
            <strong>Error loading receipt:</strong>{' '}
            {error instanceof Error ? error.message : 'Unknown error'}
          </Alert>
        )}

        {!isLoading && !error && receipt && (
          <div className="receipt-container">
            {/* Success Header */}
            <div className="text-center mb-4">
              <BsCheckCircleFill className="text-success" size={64} />
              <h4 className="mt-3 text-success">Payment Successful!</h4>
              <p className="text-muted">
                Your payment has been processed successfully. Here's your receipt.
              </p>
            </div>

            {/* Receipt Details */}
            <div className="border rounded p-4 mb-3 bg-light">
              <Row className="mb-3">
                <Col md={6}>
                  <div className="mb-2">
                    <strong className="text-muted">Receipt Number:</strong>
                    <div>
                      <code className="fs-5 text-primary fw-bold">{receipt.receiptNumber}</code>
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-2">
                    <strong className="text-muted">Receipt Date:</strong>
                    <div>{new Date(receipt.receiptDate).toLocaleDateString('en-IN')}</div>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <div className="mb-2">
                    <strong className="text-muted">Payment Method:</strong>
                    <div className="text-capitalize">{receipt.paymentMethod}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-2">
                    <strong className="text-muted">Payment Date:</strong>
                    <div>{new Date(receipt.paymentDate).toLocaleDateString('en-IN')}</div>
                  </div>
                </Col>
              </Row>

              <hr />

              {/* Bill Numbers */}
              {receipt.billNumbers && receipt.billNumbers.length > 0 && (
                <Row className="mb-3">
                  <Col>
                    <strong className="text-muted">Bills Paid:</strong>
                    <div className="mt-1">
                      {receipt.billNumbers.map((billNo, idx) => (
                        <code key={idx} className="me-2 text-primary">
                          {billNo}
                        </code>
                      ))}
                    </div>
                  </Col>
                </Row>
              )}

              {/* Amount Details */}
              <Table bordered className="mb-0 bg-white">
                <tbody>
                  <tr>
                    <td className="fw-semibold">Amount Paid</td>
                    <td className="text-end">₹{receipt.amount.toLocaleString()}</td>
                  </tr>
                  {receipt.taxAmount && receipt.taxAmount > 0 && (
                    <tr>
                      <td className="fw-semibold">Tax Amount</td>
                      <td className="text-end">₹{receipt.taxAmount.toLocaleString()}</td>
                    </tr>
                  )}
                  <tr className="table-success">
                    <td className="fw-bold">Total Amount</td>
                    <td className="text-end fw-bold fs-5">
                      ₹{receipt.totalAmount.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </Table>

              {receipt.narration && (
                <div className="mt-3">
                  <strong className="text-muted">Narration:</strong>
                  <p className="mb-0 mt-1">{receipt.narration}</p>
                </div>
              )}
            </div>

            {/* Footer Note */}
            <div className="text-center text-muted small">
              <p className="mb-0">
                This is a computer-generated receipt and does not require a signature.
              </p>
              <p className="mb-0">
                Please retain this receipt for your records.
              </p>
            </div>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onHide}>
          Close
        </Button>
        <Button
          variant="outline-primary"
          onClick={handlePrint}
          disabled={isLoading || !!error}
          className="d-flex align-items-center gap-2"
        >
          <BsPrinter />
          Print
        </Button>
        <Button
          variant="primary"
          onClick={handleDownloadPdf}
          disabled={isLoading || !!error || isDownloading}
          className="d-flex align-items-center gap-2"
        >
          {isDownloading ? (
            <>
              <Spinner animation="border" size="sm" />
              Downloading...
            </>
          ) : (
            <>
              <BsDownload />
              Download PDF
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default PaymentReceiptModal;
