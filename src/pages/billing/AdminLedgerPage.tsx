import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Spinner,
  Alert,
  Form,
  Button,
  InputGroup,
  Pagination,
  Modal,
} from 'react-bootstrap';
import { BsSearch, BsDownload, BsFilter, BsXCircle, BsFileEarmarkText } from 'react-icons/bs';
import { adminBillingService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import type { GetLedgerEntriesParams, LedgerEntry, Receipt } from '../../../api-types';

export default function AdminLedgerPage() {
  const { user } = useAuth();
  
  // Filter State
  const [filters, setFilters] = useState<GetLedgerEntriesParams>({
    societyId: user?.societyId ? parseInt(user.societyId) : undefined,
    page: 1,
    limit: 20,
    sortBy: 'entryDate',
    sortDirection: 'desc',
  });
  const [showFilters, setShowFilters] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Query: Fetch ledger entries
  const {
    data: ledgerData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['ledger-entries', filters],
    queryFn: () => adminBillingService.getLedgerEntries(filters),
    enabled: !!filters.societyId,
    refetchInterval: 30000, // Refresh every 30s
  });

  // Handle filter change
  const handleFilterChange = (key: keyof GetLedgerEntriesParams, value: string | number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: key !== 'page' ? 1 : prev.page, // Reset to page 1 when filters change
    }));
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setFilters({
      societyId: user?.societyId ? parseInt(user.societyId) : undefined,
      page: 1,
      limit: 20,
      sortBy: 'entryDate',
      sortDirection: 'desc',
    });
  };

  // Handle CSV export
  const handleExportCSV = async () => {
    if (!filters.societyId) {
      toast.error('Society ID is required for export');
      return;
    }

    try {
      toast.info('Generating CSV export...');
      const blob = await adminBillingService.exportLedger({
        ...filters,
        format: 'csv',
      });
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ledger-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Ledger exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export ledger');
    }
  };

  // Handle receipt view
  const handleViewReceipt = async (referenceId: string | undefined) => {
    if (!referenceId) {
      toast.error('No receipt available for this transaction');
      return;
    }

    try {
      const receipt = await adminBillingService.getReceiptById(referenceId);
      setSelectedReceipt(receipt);
      setShowReceiptModal(true);
    } catch (error) {
      console.error('Receipt fetch error:', error);
      toast.error('Failed to load receipt');
    }
  };

  // Handle receipt PDF download
  const handleDownloadReceiptPdf = async (receiptId: string) => {
    try {
      const blob = await adminBillingService.downloadReceiptPdf(receiptId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt-${receiptId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Receipt downloaded');
    } catch (error) {
      console.error('PDF download error:', error);
      toast.error('Failed to download receipt PDF');
    }
  };

  // Pagination
  const totalPages = ledgerData?.totalPages || 0;
  const currentPage = ledgerData?.page || 1;

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    if (startPage > 1) {
      pages.push(
        <Pagination.First key="first" onClick={() => handleFilterChange('page', 1)} />
      );
    }

    if (currentPage > 1) {
      pages.push(
        <Pagination.Prev
          key="prev"
          onClick={() => handleFilterChange('page', currentPage - 1)}
        />
      );
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => handleFilterChange('page', i)}
        >
          {i}
        </Pagination.Item>
      );
    }

    if (currentPage < totalPages) {
      pages.push(
        <Pagination.Next
          key="next"
          onClick={() => handleFilterChange('page', currentPage + 1)}
        />
      );
    }

    if (endPage < totalPages) {
      pages.push(
        <Pagination.Last
          key="last"
          onClick={() => handleFilterChange('page', totalPages)}
        />
      );
    }

    return <Pagination className="mb-0">{pages}</Pagination>;
  };

  return (
    <Container fluid className="py-4">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <h2>Ledger Management</h2>
          <p className="text-muted">View and manage flat-wise ledger entries</p>
        </Col>
        <Col xs="auto" className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            onClick={() => setShowFilters(!showFilters)}
            className="d-flex align-items-center gap-2"
          >
            <BsFilter />
            {showFilters ? 'Hide' : 'Show'} Filters
          </Button>
          <Button
            variant="primary"
            onClick={handleExportCSV}
            disabled={!ledgerData || ledgerData.entries.length === 0}
            className="d-flex align-items-center gap-2"
          >
            <BsDownload />
            Export CSV
          </Button>
        </Col>
      </Row>

      {/* Filters Card */}
      {showFilters && (
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Unit ID</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter unit ID"
                    value={filters.unitId || ''}
                    onChange={(e) => handleFilterChange('unitId', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Entry Type</Form.Label>
                  <Form.Select
                    value={filters.entryType || ''}
                    onChange={(e) => handleFilterChange('entryType', e.target.value as any)}
                  >
                    <option value="">All Types</option>
                    <option value="Debit">Debit</option>
                    <option value="Credit">Credit</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Transaction Type</Form.Label>
                  <Form.Select
                    value={filters.transactionType || ''}
                    onChange={(e) => handleFilterChange('transactionType', e.target.value)}
                  >
                    <option value="">All Transactions</option>
                    <option value="Bill">Bill</option>
                    <option value="Payment">Payment</option>
                    <option value="Adjustment">Adjustment</option>
                    <option value="LateFee">Late Fee</option>
                    <option value="Refund">Refund</option>
                    <option value="WriteOff">Write Off</option>
                    <option value="Opening">Opening</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Search</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <BsSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search description..."
                      value={filters.search || ''}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={filters.startDate || ''}
                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">End Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={filters.endDate || ''}
                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-semibold">Sort By</Form.Label>
                  <Form.Select
                    value={filters.sortBy || 'entryDate'}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <option value="entryDate">Entry Date</option>
                    <option value="amount">Amount</option>
                    <option value="runningBalance">Running Balance</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3} className="d-flex align-items-end">
                <Button
                  variant="outline-danger"
                  onClick={handleClearFilters}
                  className="w-100"
                >
                  <BsXCircle className="me-2" />
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Summary Cards */}
      {ledgerData && ledgerData.summary && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="border-start border-4 border-info">
              <Card.Body>
                <div className="text-muted small">Opening Balance</div>
                <h4 className="mb-0">₹{ledgerData.summary.openingBalance.toLocaleString()}</h4>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-danger">
              <Card.Body>
                <div className="text-muted small">Total Debits</div>
                <h4 className="mb-0 text-danger">₹{ledgerData.summary.totalDebits.toLocaleString()}</h4>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-success">
              <Card.Body>
                <div className="text-muted small">Total Credits</div>
                <h4 className="mb-0 text-success">₹{ledgerData.summary.totalCredits.toLocaleString()}</h4>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-primary">
              <Card.Body>
                <div className="text-muted small">Closing Balance</div>
                <h4 className={`mb-0 ${ledgerData.summary.closingBalance > 0 ? 'text-danger' : 'text-success'}`}>
                  ₹{Math.abs(ledgerData.summary.closingBalance).toLocaleString()}
                </h4>
                <small className="text-muted">
                  {ledgerData.summary.closingBalance > 0 ? 'Outstanding' : 'Credit'}
                </small>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Ledger Table */}
      <Card>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading ledger entries...</p>
            </div>
          ) : error ? (
            <Alert variant="danger">
              <strong>Error loading ledger:</strong>{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </Alert>
          ) : !ledgerData || ledgerData.entries.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <p>No ledger entries found. Try adjusting your filters.</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <Table hover className="align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '120px' }}>Date</th>
                      <th>Description</th>
                      <th style={{ width: '100px' }}>Type</th>
                      <th style={{ width: '120px' }}>Transaction</th>
                      <th style={{ width: '130px' }} className="text-end">Debit (₹)</th>
                      <th style={{ width: '130px' }} className="text-end">Credit (₹)</th>
                      <th style={{ width: '130px' }} className="text-end">Balance (₹)</th>
                      <th style={{ width: '150px' }}>Reference</th>
                      <th style={{ width: '80px' }} className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledgerData.entries.map((entry: LedgerEntry) => (
                      <tr key={entry.ledgerId}>
                        <td className="small">
                          {new Date(entry.entryDate).toLocaleDateString('en-IN')}
                        </td>
                        <td>
                          <div className="fw-medium">{entry.description}</div>
                          {entry.mode && (
                            <Badge bg="secondary" className="mt-1 small">
                              {entry.mode}
                            </Badge>
                          )}
                        </td>
                        <td>
                          <Badge bg={entry.entryType === 'Debit' ? 'danger' : 'success'}>
                            {entry.entryType}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg="info" className="text-dark">
                            {entry.transactionType}
                          </Badge>
                        </td>
                        <td className="text-end">
                          {entry.entryType === 'Debit' ? (
                            <span className="text-danger fw-semibold">
                              {entry.amount.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td className="text-end">
                          {entry.entryType === 'Credit' ? (
                            <span className="text-success fw-semibold">
                              {entry.amount.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td className="text-end">
                          <span className={`fw-bold ${entry.runningBalance > 0 ? 'text-danger' : 'text-success'}`}>
                            {Math.abs(entry.runningBalance).toLocaleString()}
                          </span>
                        </td>
                        <td>
                          {entry.referenceNumber ? (
                            <code className="small text-primary">{entry.referenceNumber}</code>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td className="text-center">
                          {entry.referenceType === 'Payment' && entry.referenceId && (
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0"
                              onClick={() => handleViewReceipt(entry.referenceId)}
                              title="View Receipt"
                            >
                              <BsFileEarmarkText className="text-primary" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {/* Pagination Footer */}
              <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                <div className="text-muted">
                  Showing {((currentPage - 1) * (filters.limit || 20)) + 1} to{' '}
                  {Math.min(currentPage * (filters.limit || 20), ledgerData.total)} of{' '}
                  {ledgerData.total} entries
                </div>
                {renderPagination()}
              </div>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Receipt Modal */}
      <Modal show={showReceiptModal} onHide={() => setShowReceiptModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Receipt Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReceipt ? (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Receipt Number:</strong> {selectedReceipt.receiptNumber}
                </Col>
                <Col md={6}>
                  <strong>Date:</strong> {new Date(selectedReceipt.receiptDate).toLocaleDateString('en-IN')}
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Amount:</strong> ₹{selectedReceipt.amount.toLocaleString()}
                </Col>
                <Col md={6}>
                  <strong>Payment Method:</strong> {selectedReceipt.paymentMethod}
                </Col>
              </Row>
              {selectedReceipt.notes && (
                <Row className="mb-3">
                  <Col>
                    <strong>Notes:</strong> {selectedReceipt.notes}
                  </Col>
                </Row>
              )}
              <div className="text-muted small mt-3">
                Generated by: {selectedReceipt.generatedBy} on{' '}
                {new Date(selectedReceipt.createdAt).toLocaleString('en-IN')}
              </div>
            </div>
          ) : (
            <p>No receipt data available</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          {selectedReceipt && (
            <Button
              variant="primary"
              onClick={() => handleDownloadReceiptPdf(selectedReceipt.receiptId)}
            >
              <BsDownload className="me-2" />
              Download PDF
            </Button>
          )}
          <Button variant="secondary" onClick={() => setShowReceiptModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
