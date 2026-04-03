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
  Tabs,
  Tab,
  ProgressBar,
} from 'react-bootstrap';
import {
  BsSearch,
  BsFilter,
  BsXCircle,
  BsPlus,
  BsPencil,
  BsTrash,
  BsStar,
  BsStarFill,
  BsFileEarmarkText,
  BsTools,
  BsAward,
  BsTrophy,
  BsGraphUp,
} from 'react-icons/bs';
import { vendorService } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-toastify';
import type {
  GetVendorsParams,
  Vendor,
  VendorContract,
  WorkOrder,
  VendorRating,
} from '../../../api-types';

export default function VendorsPage() {
  const { user } = useAuth();

  // State
  const [filters, setFilters] = useState<GetVendorsParams>({
    societyId: user?.societyId ? parseInt(user.societyId) : undefined,
    page: 1,
    limit: 20,
    sortBy: 'name',
    sortDirection: 'asc',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [activeTab, setActiveTab] = useState<string>('details');

  // Query: Fetch vendors
  const {
    data: vendorsData,
    isLoading: vendorsLoading,
    error: vendorsError,
  } = useQuery({
    queryKey: ['vendors', filters],
    queryFn: () => vendorService.getVendors(filters),
    enabled: !!filters.societyId,
    refetchInterval: 30000,
  });

  // Query: Fetch selected vendor performance
  const {
    data: performanceData,
  } = useQuery({
    queryKey: ['vendor-performance', selectedVendor?.vendorId],
    queryFn: () => vendorService.getVendorPerformance(selectedVendor!.vendorId),
    enabled: !!selectedVendor,
  });

  // Query: Fetch contracts for selected vendor
  const {
    data: contractsData,
    isLoading: contractsLoading,
  } = useQuery({
    queryKey: ['vendor-contracts', selectedVendor?.vendorId],
    queryFn: () => vendorService.getVendorContracts({ vendorId: selectedVendor!.vendorId }),
    enabled: !!selectedVendor,
  });

  // Query: Fetch work orders for selected vendor
  const {
    data: workOrdersData,
    isLoading: workOrdersLoading,
  } = useQuery({
    queryKey: ['vendor-work-orders', selectedVendor?.vendorId],
    queryFn: () => vendorService.getWorkOrders({ vendorId: selectedVendor!.vendorId }),
    enabled: !!selectedVendor,
  });

  // Query: Fetch ratings for selected vendor
  const {
    data: ratingsData,
    isLoading: ratingsLoading,
  } = useQuery({
    queryKey: ['vendor-ratings', selectedVendor?.vendorId],
    queryFn: () => vendorService.getVendorRatings({ vendorId: selectedVendor!.vendorId }),
    enabled: !!selectedVendor,
  });

  // Handle filter change
  const handleFilterChange = (key: keyof GetVendorsParams, value: string | number | boolean | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: key !== 'page' ? 1 : prev.page,
    }));
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setFilters({
      societyId: user?.societyId ? parseInt(user.societyId) : undefined,
      page: 1,
      limit: 20,
      sortBy: 'name',
      sortDirection: 'asc',
    });
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return 'success';
      case 'Inactive':
        return 'secondary';
      case 'Blacklisted':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  // Render star rating
  const renderStarRating = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <BsStarFill key={i} className="text-warning" />
        ) : (
          <BsStar key={i} className="text-muted" />
        )
      );
    }
    return <div className="d-flex gap-1">{stars}</div>;
  };

  // Vendor Details Tab
  const renderDetailsTab = () => {
    if (!selectedVendor) return null;

    return (
      <div>
        <Row className="g-3">
          <Col md={6}>
            <Card>
              <Card.Header>
                <strong>Basic Information</strong>
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <div className="text-muted small">Vendor Code</div>
                  <div className="fw-semibold">{selectedVendor.vendorCode}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Company Name</div>
                  <div className="fw-semibold">{selectedVendor.companyName || '-'}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Contact Person</div>
                  <div className="fw-semibold">{selectedVendor.contactPerson || '-'}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Phone</div>
                  <div className="fw-semibold">{selectedVendor.phone}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Email</div>
                  <div className="fw-semibold">{selectedVendor.email || '-'}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">GST Number</div>
                  <div className="fw-semibold">{selectedVendor.gstNumber || '-'}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Service Categories</div>
                  <div className="fw-semibold">{selectedVendor.serviceCategories || '-'}</div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Address</div>
                  <div className="fw-semibold">
                    {selectedVendor.address || '-'}
                    {selectedVendor.city && <>, {selectedVendor.city}</>}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="mb-3">
              <Card.Header>
                <strong>Status & Rating</strong>
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <div className="text-muted small">Status</div>
                  <Badge bg={getStatusBadge(selectedVendor.status)} className="mt-1">
                    {selectedVendor.status}
                  </Badge>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Preferred Vendor</div>
                  <div>
                    {selectedVendor.isPreferred ? (
                      <Badge bg="primary" className="d-flex align-items-center gap-1 w-auto">
                        <BsTrophy />
                        Preferred
                      </Badge>
                    ) : (
                      <span className="text-muted">No</span>
                    )}
                  </div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Average Rating</div>
                  <div className="d-flex align-items-center gap-2">
                    {renderStarRating(Math.round(selectedVendor.rating || 0))}
                    <span className="fw-semibold">
                      {selectedVendor.rating?.toFixed(1) || '0.0'} / 5.0
                    </span>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="text-muted small">Total Ratings</div>
                  <div className="fw-semibold">{selectedVendor.totalRatings} reviews</div>
                </div>
              </Card.Body>
            </Card>

            {performanceData && (
              <Card>
                <Card.Header>
                  <strong>
                    <BsGraphUp className="me-2" />
                    Performance Metrics
                  </strong>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <div className="text-muted small">Total Work Orders</div>
                    <div className="fw-semibold fs-4">{performanceData.totalWorkOrders}</div>
                  </div>
                  <div className="mb-3">
                    <div className="text-muted small">Completed Work Orders</div>
                    <div className="fw-semibold fs-4">{performanceData.completedWorkOrders}</div>
                  </div>
                  <div className="mb-3">
                    <div className="text-muted small">On-Time Completion Rate</div>
                    <ProgressBar
                      now={performanceData.onTimeCompletionRate}
                      label={`${performanceData.onTimeCompletionRate.toFixed(1)}%`}
                      variant={performanceData.onTimeCompletionRate >= 80 ? 'success' : 'warning'}
                    />
                  </div>
                  <div className="mb-3">
                    <div className="text-muted small">Average Completion Time</div>
                    <div className="fw-semibold">{performanceData.averageCompletionTime} hours</div>
                  </div>
                  <div className="mb-3">
                    <div className="text-muted small">Active Contracts</div>
                    <div className="fw-semibold">{performanceData.activeContracts}</div>
                  </div>
                  <div className="mb-3">
                    <div className="text-muted small">Total Revenue</div>
                    <div className="fw-semibold fs-4">₹{performanceData.totalRevenue.toLocaleString()}</div>
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      </div>
    );
  };

  // Contracts Tab
  const renderContractsTab = () => {
    if (contractsLoading) {
      return (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      );
    }

    if (!contractsData || contractsData.contracts.length === 0) {
      return (
        <div className="text-center py-5 text-muted">
          <BsFileEarmarkText className="fs-1 mb-3 opacity-50" />
          <p>No contracts found</p>
        </div>
      );
    }

    return (
      <div className="table-responsive">
        <Table hover className="align-middle">
          <thead className="table-light">
            <tr>
              <th>Contract Number</th>
              <th>Title</th>
              <th>Type</th>
              <th>Value</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Auto Renewal</th>
            </tr>
          </thead>
          <tbody>
            {contractsData.contracts.map((contract: VendorContract) => (
              <tr key={contract.contractId}>
                <td>
                  <code>{contract.contractNumber}</code>
                </td>
                <td>
                  <div className="fw-semibold">{contract.title}</div>
                  {contract.description && (
                    <div className="small text-muted text-truncate" style={{ maxWidth: '300px' }}>
                      {contract.description}
                    </div>
                  )}
                </td>
                <td>{contract.contractType}</td>
                <td className="fw-semibold">₹{contract.contractValue.toLocaleString()}</td>
                <td className="small">{new Date(contract.startDate).toLocaleDateString('en-IN')}</td>
                <td className="small">{new Date(contract.endDate).toLocaleDateString('en-IN')}</td>
                <td>
                  <Badge bg={contract.status === 'Active' ? 'success' : contract.status === 'Expired' ? 'warning' : 'danger'}>
                    {contract.status}
                  </Badge>
                </td>
                <td>
                  <Badge bg={contract.autoRenewal ? 'info' : 'secondary'}>
                    {contract.autoRenewal ? 'Yes' : 'No'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    );
  };

  // Work Orders Tab
  const renderWorkOrdersTab = () => {
    if (workOrdersLoading) {
      return (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      );
    }

    if (!workOrdersData || workOrdersData.workOrders.length === 0) {
      return (
        <div className="text-center py-5 text-muted">
          <BsTools className="fs-1 mb-3 opacity-50" />
          <p>No work orders found</p>
        </div>
      );
    }

    return (
      <div className="table-responsive">
        <Table hover className="align-middle">
          <thead className="table-light">
            <tr>
              <th>WO Number</th>
              <th>Title</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Scheduled</th>
              <th>Completed</th>
              <th>Cost</th>
            </tr>
          </thead>
          <tbody>
            {workOrdersData.workOrders.map((wo: WorkOrder) => (
              <tr key={wo.workOrderId}>
                <td>
                  <code>{wo.workOrderNumber}</code>
                </td>
                <td>
                  <div className="fw-semibold">{wo.title}</div>
                  {wo.description && (
                    <div className="small text-muted text-truncate" style={{ maxWidth: '300px' }}>
                      {wo.description}
                    </div>
                  )}
                </td>
                <td>{wo.workType}</td>
                <td>
                  <Badge bg={wo.priority === 'High' ? 'danger' : wo.priority === 'Medium' ? 'warning' : 'info'}>
                    {wo.priority}
                  </Badge>
                </td>
                <td>
                  <Badge bg="primary">{wo.status}</Badge>
                </td>
                <td className="small">
                  {wo.scheduledDate ? new Date(wo.scheduledDate).toLocaleDateString('en-IN') : '-'}
                </td>
                <td className="small">
                  {wo.completedAt ? new Date(wo.completedAt).toLocaleDateString('en-IN') : '-'}
                </td>
                <td>
                  <div className="small text-muted">Est: ₹{wo.estimatedCost?.toLocaleString() || '-'}</div>
                  <div className="fw-semibold">Act: ₹{wo.actualCost?.toLocaleString() || '-'}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    );
  };

  // Ratings Tab
  const renderRatingsTab = () => {
    if (ratingsLoading) {
      return (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      );
    }

    if (!ratingsData) {
      return (
        <div className="text-center py-5 text-muted">
          <BsAward className="fs-1 mb-3 opacity-50" />
          <p>No ratings found</p>
        </div>
      );
    }

    return (
      <div>
        {/* Rating Summary */}
        <Row className="mb-4">
          <Col md={4}>
            <Card className="text-center">
              <Card.Body>
                <div className="text-muted small">Average Rating</div>
                <div className="display-4 fw-bold text-warning my-2">
                  {ratingsData.averageRating.toFixed(1)}
                </div>
                {renderStarRating(Math.round(ratingsData.averageRating))}
                <div className="text-muted small mt-2">Based on {ratingsData.totalRatings} reviews</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={8}>
            <Card>
              <Card.Header>
                <strong>Rating Distribution</strong>
              </Card.Header>
              <Card.Body>
                {ratingsData.ratingDistribution.map((dist) => (
                  <div key={dist.rating} className="mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <div style={{ width: '80px' }}>{dist.rating} stars</div>
                      <ProgressBar
                        now={(dist.count / ratingsData.totalRatings) * 100}
                        style={{ flex: 1 }}
                        variant="warning"
                      />
                      <div style={{ width: '60px', textAlign: 'right' }}>{dist.count}</div>
                    </div>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Ratings List */}
        <Card>
          <Card.Header>
            <strong>Recent Reviews</strong>
          </Card.Header>
          <Card.Body>
            {ratingsData.ratings.length === 0 ? (
              <p className="text-center text-muted py-3">No reviews yet</p>
            ) : (
              <div>
                {ratingsData.ratings.map((rating: VendorRating) => (
                  <div key={rating.ratingId} className="border-bottom py-3">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <strong>{rating.userName}</strong>
                        {rating.serviceCategory && (
                          <Badge bg="secondary" className="ms-2">
                            {rating.serviceCategory}
                          </Badge>
                        )}
                      </div>
                      <div className="text-end">
                        {renderStarRating(rating.rating)}
                        <div className="text-muted small">
                          {new Date(rating.ratedAt).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                    </div>
                    {rating.comment && <div className="text-muted">{rating.comment}</div>}
                  </div>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>
      </div>
    );
  };

  return (
    <Container fluid className="py-4">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <h2>Vendor Management</h2>
          <p className="text-muted">Manage vendors, contracts, work orders, and performance</p>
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
            className="d-flex align-items-center gap-2"
            onClick={() => toast.info('Add vendor functionality coming soon')}
          >
            <BsPlus />
            Add Vendor
          </Button>
        </Col>
      </Row>

      <Row>
        {/* Vendors List */}
        <Col md={4}>
          <Card>
            <Card.Header>
              <strong>Vendors List</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {/* Filters */}
              {showFilters && (
                <div className="p-3 border-bottom">
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Status</Form.Label>
                    <Form.Select
                      size="sm"
                      value={filters.status || ''}
                      onChange={(e) => handleFilterChange('status', e.target.value as any)}
                    >
                      <option value="">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Blacklisted">Blacklisted</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Search</Form.Label>
                    <InputGroup size="sm">
                      <InputGroup.Text>
                        <BsSearch />
                      </InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="Search vendors..."
                        value={filters.search || ''}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                      />
                    </InputGroup>
                  </Form.Group>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={handleClearFilters}
                    className="w-100"
                  >
                    <BsXCircle className="me-1" />
                    Clear
                  </Button>
                </div>
              )}

              {/* Vendors List */}
              <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                {vendorsLoading ? (
                  <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" size="sm" />
                  </div>
                ) : vendorsError ? (
                  <Alert variant="danger" className="m-3">
                    Error loading vendors
                  </Alert>
                ) : !vendorsData || vendorsData.vendors.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    <p>No vendors found</p>
                  </div>
                ) : (
                  vendorsData.vendors.map((vendor: Vendor) => (
                    <div
                      key={vendor.vendorId}
                      className={`p-3 border-bottom ${selectedVendor?.vendorId === vendor.vendorId ? 'bg-primary bg-opacity-10' : ''}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedVendor(vendor);
                        setActiveTab('details');
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <strong>{vendor.name}</strong>
                        <Badge bg={getStatusBadge(vendor.status)} className="ms-2">
                          {vendor.status}
                        </Badge>
                      </div>
                      {vendor.companyName && (
                        <div className="small text-muted mb-1">{vendor.companyName}</div>
                      )}
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-1 small">
                          {renderStarRating(Math.round(vendor.rating || 0))}
                          <span className="text-muted ms-1">
                            {vendor.rating?.toFixed(1) || '0.0'} ({vendor.totalRatings})
                          </span>
                        </div>
                        {vendor.isPreferred && (
                          <BsTrophy className="text-warning" title="Preferred Vendor" />
                        )}
                      </div>
                      <div className="small text-muted mt-1">
                        {vendor.serviceCategories || 'No categories'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Vendor Details with Tabs */}
        <Col md={8}>
          {selectedVendor ? (
            <Card>
              <Card.Header>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-0">{selectedVendor.name}</h5>
                    {selectedVendor.companyName && (
                      <small className="text-muted">{selectedVendor.companyName}</small>
                    )}
                  </div>
                  <div className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      onClick={() => toast.info('Edit functionality coming soon')}
                    >
                      <BsPencil />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => toast.info('Delete functionality coming soon')}
                    >
                      <BsTrash />
                    </Button>
                  </div>
                </div>
              </Card.Header>
              <Card.Body>
                <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'details')} className="mb-3">
                  <Tab eventKey="details" title="Details">
                    {renderDetailsTab()}
                  </Tab>
                  <Tab
                    eventKey="contracts"
                    title={
                      <span>
                        Contracts
                        {contractsData && (
                          <Badge bg="secondary" className="ms-2">
                            {contractsData.contracts.length}
                          </Badge>
                        )}
                      </span>
                    }
                  >
                    {renderContractsTab()}
                  </Tab>
                  <Tab
                    eventKey="workOrders"
                    title={
                      <span>
                        Work Orders
                        {workOrdersData && (
                          <Badge bg="secondary" className="ms-2">
                            {workOrdersData.workOrders.length}
                          </Badge>
                        )}
                      </span>
                    }
                  >
                    {renderWorkOrdersTab()}
                  </Tab>
                  <Tab
                    eventKey="ratings"
                    title={
                      <span>
                        Ratings & Performance
                        {ratingsData && (
                          <Badge bg="warning" className="ms-2">
                            {ratingsData.averageRating.toFixed(1)}
                          </Badge>
                        )}
                      </span>
                    }
                  >
                    {renderRatingsTab()}
                  </Tab>
                </Tabs>
              </Card.Body>
            </Card>
          ) : (
            <Card>
              <Card.Body className="text-center py-5 text-muted">
                <BsTools className="fs-1 mb-3 opacity-50" />
                <p>Select a vendor to view details</p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
}
