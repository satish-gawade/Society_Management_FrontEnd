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
  ButtonGroup,
  Form,
} from 'react-bootstrap';
import {
  BsReceipt,
  BsDownload,
  BsCreditCard,
  BsCheckCircle,
  BsExclamationCircle,
  BsClock,
} from 'react-icons/bs';
import { toast } from 'react-toastify';
import { billService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import PaymentReceiptModal from '@/components/billing/PaymentReceiptModal';

export default function BillsPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedBills, setSelectedBills] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'overdue' | 'paid'>('all');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [completedPaymentId, setCompletedPaymentId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'Wallet'>('UPI');

  // Get user's unit ID (assuming user has unitId in their profile)
  // In a real app, this might come from user.unitMemberships[0].unitId
  const unitId = user?.userId; // Placeholder - adjust based on actual data structure

  // Fetch bills for the unit
  const {
    data: billsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['unit-bills', unitId],
    queryFn: () => billService.getUnitBills(unitId!),
    enabled: !!unitId,
  });

  // Filter bills based on selected filter
  const filteredBills = billsData?.bills.filter((bill) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return bill.status === 'Pending';
    if (filter === 'overdue') return bill.status === 'Overdue';
    if (filter === 'paid') return bill.status === 'Paid';
    return true;
  });

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Overdue':
        return 'danger';
      case 'Cancelled':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid':
        return <BsCheckCircle className="me-1" />;
      case 'Pending':
        return <BsClock className="me-1" />;
      case 'Overdue':
        return <BsExclamationCircle className="me-1" />;
      default:
        return null;
    }
  };

  // Handle bill selection for payment
  const handleBillSelection = (billId: string) => {
    setSelectedBills((prev) =>
      prev.includes(billId)
        ? prev.filter((id) => id !== billId)
        : [...prev, billId]
    );
  };

  // Handle select all pending/overdue bills
  const handleSelectAllPending = () => {
    const pendingBills = billsData?.bills
      .filter((bill) => bill.status === 'Pending' || bill.status === 'Overdue')
      .map((bill) => bill.billId) || [];
    
    setSelectedBills(pendingBills);
  };

  // Calculate total for selected bills
  const selectedTotal = billsData?.bills
    .filter((bill) => selectedBills.includes(bill.billId))
    .reduce((sum, bill) => sum + bill.totalAmount, 0) || 0;

  // Handle PDF download
  const handleDownloadPdf = async (billId: string, billNumber?: string) => {
    try {
      const blob = await billService.downloadBillPdf(billId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bill-${billNumber || billId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF download failed:', err);
    }
  };

  // Handle pay now (placeholder - will integrate with payment gateway)
  const paymentMutation = useMutation({
    mutationFn: (data: { billIds: string[]; paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Wallet' }) =>
      billService.initiatePayment(data),
    onSuccess: (response) => {
      // In real scenario, redirect to payment gateway
      // For now, simulate successful payment
      toast.success('Payment initiated successfully!');
      
      // Simulate payment completion (in real app, this comes from webhook)
      setTimeout(() => {
        setCompletedPaymentId(response.paymentId);
        setShowReceiptModal(true);
        setSelectedBills([]);
        queryClient.invalidateQueries({ queryKey: ['unit-bills', unitId] });
      }, 2000);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Payment initiation failed');
    },
  });

  const handlePayNow = () => {
    if (selectedBills.length === 0) {
      toast.warning('Please select at least one bill to pay');
      return;
    }

    const totalAmount = billsData?.bills
      .filter((bill) => selectedBills.includes(bill.billId))
      .reduce((sum, bill) => sum + bill.totalAmount, 0) || 0;

    if (window.confirm(`Proceed to pay ₹${totalAmount.toLocaleString()} for ${selectedBills.length} bill(s)?`)) {
      paymentMutation.mutate({
        billIds: selectedBills,
        paymentMethod,
      });
    }
  };

  if (!unitId) {
    return (
      <Container fluid className="py-4">
        <Alert variant="warning">
          Unable to load bills. Unit information not found in your profile.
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
                <BsReceipt className="me-2" />
                My Bills
              </h2>
              <p className="text-muted mb-0">
                View and pay your maintenance bills
              </p>
            </div>
            {selectedBills.length > 0 && (
              <div className="d-flex align-items-center gap-3">
                <Form.Select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  style={{ width: 'auto' }}
                  size="sm"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="NetBanking">Net Banking</option>
                  <option value="Wallet">Wallet</option>
                </Form.Select>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handlePayNow}
                  disabled={paymentMutation.isPending}
                >
                  {paymentMutation.isPending ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <BsCreditCard className="me-2" />
                      Pay ₹{selectedTotal.toLocaleString()}
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </Col>
      </Row>

      {/* Summary Cards */}
      {!isLoading && billsData && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="border-start border-4 border-warning">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Pending</div>
                    <h3 className="mb-0">₹{billsData.summary.totalPending.toLocaleString()}</h3>
                    <small className="text-muted">{billsData.summary.pendingCount} bills</small>
                  </div>
                  <BsClock className="fs-1 text-warning opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-danger">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Overdue</div>
                    <h3 className="mb-0 text-danger">₹{billsData.summary.totalOverdue.toLocaleString()}</h3>
                    <small className="text-muted">{billsData.summary.overdueCount} bills</small>
                  </div>
                  <BsExclamationCircle className="fs-1 text-danger opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-success">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Paid</div>
                    <h3 className="mb-0 text-success">₹{billsData.summary.totalPaid.toLocaleString()}</h3>
                    <small className="text-muted">{billsData.summary.paidCount} bills</small>
                  </div>
                  <BsCheckCircle className="fs-1 text-success opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-primary">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Total Outstanding</div>
                    <h3 className="mb-0">
                      ₹{(billsData.summary.totalPending + billsData.summary.totalOverdue).toLocaleString()}
                    </h3>
                    <small className="text-muted">
                      {billsData.summary.pendingCount + billsData.summary.overdueCount} bills
                    </small>
                  </div>
                  <BsReceipt className="fs-1 text-primary opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Filter and Actions */}
      <Card className="mb-3">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <ButtonGroup>
                <Button
                  variant={filter === 'all' ? 'primary' : 'outline-primary'}
                  size="sm"
                  onClick={() => setFilter('all')}
                >
                  All Bills
                </Button>
                <Button
                  variant={filter === 'pending' ? 'warning' : 'outline-warning'}
                  size="sm"
                  onClick={() => setFilter('pending')}
                >
                  Pending
                </Button>
                <Button
                  variant={filter === 'overdue' ? 'danger' : 'outline-danger'}
                  size="sm"
                  onClick={() => setFilter('overdue')}
                >
                  Overdue
                </Button>
                <Button
                  variant={filter === 'paid' ? 'success' : 'outline-success'}
                  size="sm"
                  onClick={() => setFilter('paid')}
                >
                  Paid
                </Button>
              </ButtonGroup>
            </Col>
            <Col md={6} className="text-end">
              {billsData && billsData.summary.pendingCount + billsData.summary.overdueCount > 0 && (
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={handleSelectAllPending}
                >
                  Select All Pending
                </Button>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Bills Table */}
      <Card>
        <Card.Body>
          {isLoading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading bills...</p>
            </div>
          )}

          {error && (
            <Alert variant="danger">
              <strong>Error loading bills:</strong>{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </Alert>
          )}

          {!isLoading && !error && filteredBills && (
            <>
              {filteredBills.length === 0 ? (
                <div className="text-center py-5">
                  <BsReceipt className="fs-1 mb-3 opacity-50" style={{ fontSize: '80px' }} />
                  {filter === 'all' ? (
                    <>
                      <h5 className="text-muted">No Bills Yet</h5>
                      <p className="text-muted">
                        You don't have any bills at the moment. Bills will appear here when they are generated.
                      </p>
                    </>
                  ) : filter === 'pending' ? (
                    <>
                      <h5 className="text-muted">No Pending Bills</h5>
                      <p className="text-muted">
                        All caught up! You have no pending bills to pay.
                      </p>
                    </>
                  ) : filter === 'overdue' ? (
                    <>
                      <h5 className="text-success">Great Job!</h5>
                      <p className="text-muted">
                        You have no overdue bills. Keep it up!
                      </p>
                    </>
                  ) : (
                    <>
                      <h5 className="text-muted">No Paid Bills</h5>
                      <p className="text-muted">
                        Your payment history will appear here once you make payments.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div className="table-responsive">
                    <Table hover className="align-middle">
                      <thead className="table-light">
                        <tr>
                          <th style={{ width: '50px' }}>
                            <input
                              type="checkbox"
                              className="form-check-input"
                              onChange={(e) => {
                                if (e.target.checked) {
                                  handleSelectAllPending();
                                } else {
                                  setSelectedBills([]);
                                }
                              }}
                              checked={
                                selectedBills.length > 0 &&
                                selectedBills.length ===
                                  billsData?.bills.filter(
                                    (b) => b.status === 'Pending' || b.status === 'Overdue'
                                  ).length
                              }
                            />
                          </th>
                          <th>Bill Number</th>
                          <th>Bill Type</th>
                          <th>Generated Date</th>
                          <th>Due Date</th>
                          <th>Amount</th>
                          <th>Late Fee</th>
                          <th>Total Amount</th>
                          <th>Status</th>
                          <th>Paid Date</th>
                          <th className="text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBills.map((bill) => (
                          <tr key={bill.billId}>
                            <td>
                              {(bill.status === 'Pending' || bill.status === 'Overdue') && (
                                <input
                                  type="checkbox"
                                  className="form-check-input"
                                  checked={selectedBills.includes(bill.billId)}
                                  onChange={() => handleBillSelection(bill.billId)}
                                />
                              )}
                            </td>
                            <td>
                              <code className="text-primary fw-bold" style={{ fontSize: '0.9rem' }}>
                                {bill.billNumber || bill.billId.slice(0, 8)}
                              </code>
                            </td>
                            <td>
                              <Badge bg="info" className="text-dark">
                                {bill.billType}
                              </Badge>
                            </td>
                            <td>
                              {new Date(bill.generatedAt).toLocaleDateString('en-IN')}
                            </td>
                            <td>
                              {new Date(bill.dueDate).toLocaleDateString('en-IN')}
                              {bill.status === 'Overdue' && (
                                <div className="text-danger small">
                                  Overdue by{' '}
                                  {Math.floor(
                                    (new Date().getTime() - new Date(bill.dueDate).getTime()) /
                                      (1000 * 60 * 60 * 24)
                                  )}{' '}
                                  days
                                </div>
                              )}
                            </td>
                            <td>₹{bill.amount.toLocaleString()}</td>
                            <td>
                              {bill.lateFeeAmount ? (
                                <span className="text-danger">
                                  ₹{bill.lateFeeAmount.toLocaleString()}
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td>
                              <strong>₹{bill.totalAmount.toLocaleString()}</strong>
                            </td>
                            <td>
                              <Badge bg={getStatusBadge(bill.status)}>
                                {getStatusIcon(bill.status)}
                                {bill.status}
                              </Badge>
                            </td>
                            <td>
                              {bill.paidAt
                                ? new Date(bill.paidAt).toLocaleDateString('en-IN')
                                : '-'}
                            </td>
                            <td className="text-center">
                              <Button
                                variant="link"
                                size="sm"
                                className="p-0 me-2"
                                onClick={() => handleDownloadPdf(bill.billId, bill.billNumber)}
                                title="Download PDF"
                              >
                                <BsDownload />
                              </Button>
                              {(bill.status === 'Pending' || bill.status === 'Overdue') && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="p-0"
                                  onClick={() => {
                                    setSelectedBills([bill.billId]);
                                    handlePayNow();
                                  }}
                                  title="Pay Now"
                                >
                                  <BsCreditCard />
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>

                  {/* Summary Footer */}
                  <div className="mt-3 pt-3 border-top">
                    <Row>
                      <Col md={6}>
                        {selectedBills.length > 0 && (
                          <div className="text-muted">
                            {selectedBills.length} bill(s) selected
                          </div>
                        )}
                      </Col>
                      <Col md={6} className="text-end">
                        <div className="text-muted">
                          Showing {filteredBills.length} of {billsData?.bills.length} bills
                        </div>
                      </Col>
                    </Row>
                  </div>
                </>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Help Section */}
      {billsData && billsData.summary.overdueCount > 0 && (
        <Alert variant="warning" className="mt-3">
          <Alert.Heading className="h6">
            <BsExclamationCircle className="me-2" />
            You have {billsData.summary.overdueCount} overdue bill(s)
          </Alert.Heading>
          <p className="mb-0">
            Total overdue amount: ₹{billsData.summary.totalOverdue.toLocaleString()}.
            Please pay at the earliest to avoid additional late fees.
          </p>
        </Alert>
      )}

      <Card className="mt-3 bg-light">
        <Card.Body>
          <h6 className="mb-2">Payment Information</h6>
          <ul className="mb-0 small text-muted">
            <li>Select one or more bills to pay together</li>
            <li>Download bill PDFs for your records</li>
            <li>Late fees are automatically calculated for overdue bills</li>
            <li>Payments are processed securely through our payment gateway</li>
            <li>You will receive a payment receipt after successful payment</li>
          </ul>
        </Card.Body>
      </Card>

      {/* Payment Receipt Modal */}
      <PaymentReceiptModal
        show={showReceiptModal}
        onHide={() => {
          setShowReceiptModal(false);
          setCompletedPaymentId(null);
        }}
        paymentId={completedPaymentId}
      />
    </Container>
  );
}
