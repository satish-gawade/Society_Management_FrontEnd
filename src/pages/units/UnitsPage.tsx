import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
  InputGroup,
  Form,
  Pagination,
} from 'react-bootstrap';
import {
  BsBuildings,
  BsSearch,
  BsFilter,
  BsX,
  BsDownload,
  BsPlus,
  BsSortUp,
  BsSortDown,
  BsPeople,
} from 'react-icons/bs';
import { unitService } from '@/services';
import type { GetUnitsParams } from '@/services/unitService';
import { useAuth } from '@/hooks/useAuth';

export default function UnitsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<GetUnitsParams>({
    societyId: user?.societyId ? parseInt(user.societyId) : undefined,
    page: 1,
    limit: 20,
    sortBy: 'unitNumber',
    sortDirection: 'asc',
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch units with filters
  const {
    data: unitsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['units', filters],
    queryFn: () => unitService.getUnits(filters),
    enabled: !!filters.societyId,
  });

  // Handle filter changes
  const handleFilterChange = (
    key: keyof GetUnitsParams,
    value: string | number | undefined
  ) => {
    setFilters((prev: GetUnitsParams) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: 1, // Reset to first page when filters change
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      societyId: user?.societyId ? parseInt(user.societyId) : undefined,
      page: 1,
      limit: 20,
      sortBy: 'unitNumber',
      sortDirection: 'asc',
    });
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setFilters((prev: GetUnitsParams) => ({ ...prev, page: newPage }));
  };

  // Handle sorting
  const handleSort = (column: GetUnitsParams['sortBy']) => {
    setFilters((prev: GetUnitsParams) => ({
      ...prev,
      sortBy: column,
      sortDirection:
        prev.sortBy === column && prev.sortDirection === 'asc' ? 'desc' : 'asc',
    }));
  };

  // Check if any filters are applied
  const hasActiveFilters =
    filters.buildingId ||
    filters.wingId ||
    filters.floor !== undefined ||
    filters.unitType ||
    filters.occupancyStatus ||
    filters.searchTerm ||
    filters.minArea !== undefined ||
    filters.maxArea !== undefined ||
    filters.bedrooms !== undefined;

  // Get occupancy status badge variant
  const getOccupancyBadge = (status: string) => {
    switch (status) {
      case 'Occupied':
        return 'success';
      case 'Vacant':
        return 'warning';
      case 'UnderMaintenance':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  // Render sort icon
  const renderSortIcon = (column: GetUnitsParams['sortBy']) => {
    if (filters.sortBy !== column) return null;
    return filters.sortDirection === 'asc' ? (
      <BsSortUp className="ms-1" />
    ) : (
      <BsSortDown className="ms-1" />
    );
  };

  // Handle export
  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      const blob = await unitService.exportUnits({
        societyId: filters.societyId,
        buildingId: filters.buildingId,
        wingId: filters.wingId,
        occupancyStatus: filters.occupancyStatus,
        format,
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `units-export-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  if (!filters.societyId) {
    return (
      <Container fluid className="py-4">
        <Alert variant="warning">
          Please select a society to view units.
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
                <BsBuildings className="me-2" />
                Units Management
              </h2>
              <p className="text-muted mb-0">
                View and manage all units in your society
              </p>
            </div>
            <div className="d-flex gap-2">
              <Button
                variant="outline-success"
                size="sm"
                onClick={() => handleExport('csv')}
              >
                <BsDownload className="me-1" />
                Export CSV
              </Button>
              <Button
                variant="outline-success"
                size="sm"
                onClick={() => handleExport('xlsx')}
              >
                <BsDownload className="me-1" />
                Export Excel
              </Button>
              <Button variant="primary" size="sm">
                <BsPlus className="me-1" />
                Add Unit
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Card className="mb-3">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <BsSearch />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search by unit number, owner name..."
                  value={filters.searchTerm || ''}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                />
                {filters.searchTerm && (
                  <Button
                    variant="outline-secondary"
                    onClick={() => handleFilterChange('searchTerm', '')}
                  >
                    <BsX />
                  </Button>
                )}
              </InputGroup>
            </Col>
            <Col md={6} className="text-end">
              <Button
                variant={showFilters ? 'primary' : 'outline-primary'}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <BsFilter className="me-1" />
                Filters
                {hasActiveFilters && (
                  <Badge bg="danger" className="ms-2">
                    Active
                  </Badge>
                )}
              </Button>
              {hasActiveFilters && (
                <Button
                  variant="outline-secondary"
                  size="sm"
                  className="ms-2"
                  onClick={clearFilters}
                >
                  <BsX className="me-1" />
                  Clear Filters
                </Button>
              )}
            </Col>
          </Row>

          {/* Advanced Filters */}
          {showFilters && (
            <Row className="g-3 mt-2 pt-3 border-top">
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Building ID</Form.Label>
                  <Form.Control
                    size="sm"
                    placeholder="Enter building ID"
                    value={filters.buildingId || ''}
                    onChange={(e) => handleFilterChange('buildingId', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Wing ID</Form.Label>
                  <Form.Control
                    size="sm"
                    placeholder="Enter wing ID"
                    value={filters.wingId || ''}
                    onChange={(e) => handleFilterChange('wingId', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Floor</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    placeholder="Floor number"
                    value={filters.floor || ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'floor',
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Unit Type</Form.Label>
                  <Form.Select
                    size="sm"
                    value={filters.unitType || ''}
                    onChange={(e) => handleFilterChange('unitType', e.target.value)}
                  >
                    <option value="">All Types</option>
                    <option value="1BHK">1BHK</option>
                    <option value="2BHK">2BHK</option>
                    <option value="3BHK">3BHK</option>
                    <option value="4BHK">4BHK</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Studio">Studio</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Occupancy Status</Form.Label>
                  <Form.Select
                    size="sm"
                    value={filters.occupancyStatus || ''}
                    onChange={(e) =>
                      handleFilterChange('occupancyStatus', e.target.value as any)
                    }
                  >
                    <option value="">All Status</option>
                    <option value="Vacant">Vacant</option>
                    <option value="Occupied">Occupied</option>
                    <option value="UnderMaintenance">Under Maintenance</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Min Area (sq ft)</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    placeholder="Min area"
                    value={filters.minArea || ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'minArea',
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Max Area (sq ft)</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    placeholder="Max area"
                    value={filters.maxArea || ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'maxArea',
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small mb-1">Bedrooms</Form.Label>
                  <Form.Select
                    size="sm"
                    value={filters.bedrooms || ''}
                    onChange={(e) =>
                      handleFilterChange(
                        'bedrooms',
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                  >
                    <option value="">Any</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5+</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          )}
        </Card.Body>
      </Card>

      {/* Units Table */}
      <Card>
        <Card.Body>
          {isLoading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading units...</p>
            </div>
          )}

          {error && (
            <Alert variant="danger">
              <strong>Error loading units:</strong>{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </Alert>
          )}

          {!isLoading && !error && unitsData && (
            <>
              {/* Results Summary */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="text-muted">
                  Showing {unitsData.units.length} of {unitsData.pagination.totalRecords}{' '}
                  units
                </div>
                <div className="d-flex gap-2 align-items-center">
                  <Form.Label className="mb-0 me-2 small">Show:</Form.Label>
                  <Form.Select
                    size="sm"
                    style={{ width: 'auto' }}
                    value={filters.limit}
                    onChange={(e) =>
                      handleFilterChange('limit', parseInt(e.target.value))
                    }
                  >
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </Form.Select>
                </div>
              </div>

              {/* Table */}
              <div className="table-responsive">
                <Table hover className="align-middle">
                  <thead className="table-light">
                    <tr>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('unitNumber')}
                      >
                        Unit Number {renderSortIcon('unitNumber')}
                      </th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('floor')}
                      >
                        Floor {renderSortIcon('floor')}
                      </th>
                      <th>Type</th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('carpetArea')}
                      >
                        Carpet Area {renderSortIcon('carpetArea')}
                      </th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('builtUpArea')}
                      >
                        Built-up Area {renderSortIcon('builtUpArea')}
                      </th>
                      <th>Bedrooms</th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('occupancyStatus')}
                      >
                        Status {renderSortIcon('occupancyStatus')}
                      </th>
                      <th>Primary Owner</th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('monthlyRent')}
                      >
                        Rent {renderSortIcon('monthlyRent')}
                      </th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unitsData.units.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center py-4 text-muted">
                          No units found. Try adjusting your filters.
                        </td>
                      </tr>
                    ) : (
                      unitsData.units.map((unit) => (
                        <tr key={unit.unitId}>
                          <td>
                            <strong>{unit.unitNumber}</strong>
                          </td>
                          <td>{unit.floor}</td>
                          <td>
                            {unit.unitType && (
                              <Badge bg="info" className="text-dark">
                                {unit.unitType}
                              </Badge>
                            )}
                          </td>
                          <td>
                            {unit.carpetArea ? `${unit.carpetArea} sq ft` : '-'}
                          </td>
                          <td>
                            {unit.builtUpArea ? `${unit.builtUpArea} sq ft` : '-'}
                          </td>
                          <td>{unit.bedrooms || '-'}</td>
                          <td>
                            <Badge bg={getOccupancyBadge(unit.occupancyStatus)}>
                              {unit.occupancyStatus}
                            </Badge>
                          </td>
                          <td>
                            {unit.primaryOwner ? (
                              <div>
                                <div className="fw-semibold">
                                  {unit.primaryOwner.fullName}
                                </div>
                                <small className="text-muted">
                                  {unit.primaryOwner.mobile}
                                </small>
                              </div>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td>
                            {unit.monthlyRent ? (
                              <span>₹{unit.monthlyRent.toLocaleString()}</span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td className="text-center">
                            <div className="d-flex gap-2 justify-content-center">
                              <Button variant="link" size="sm" className="p-0">
                                View
                              </Button>
                              <Button
                                variant="link"
                                size="sm"
                                className="p-0"
                                onClick={() => navigate(`/units/${unit.unitId}/members`)}
                                title="Manage Members"
                              >
                                <BsPeople className="me-1" />
                                Members
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>

              {/* Pagination */}
              {unitsData.pagination.totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <div className="text-muted small">
                    Page {unitsData.pagination.currentPage} of{' '}
                    {unitsData.pagination.totalPages}
                  </div>
                  <Pagination className="mb-0">
                    <Pagination.First
                      onClick={() => handlePageChange(1)}
                      disabled={!unitsData.pagination.hasPrevious}
                    />
                    <Pagination.Prev
                      onClick={() =>
                        handlePageChange(unitsData.pagination.currentPage - 1)
                      }
                      disabled={!unitsData.pagination.hasPrevious}
                    />

                    {/* Page numbers */}
                    {Array.from(
                      { length: unitsData.pagination.totalPages },
                      (_, i) => i + 1
                    )
                      .filter((page) => {
                        const current = unitsData.pagination.currentPage;
                        return (
                          page === 1 ||
                          page === unitsData.pagination.totalPages ||
                          (page >= current - 1 && page <= current + 1)
                        );
                      })
                      .map((page, index, arr) => {
                        if (index > 0 && arr[index - 1] !== page - 1) {
                          return (
                            <>
                              <Pagination.Ellipsis key={`ellipsis-${page}`} disabled />
                              <Pagination.Item
                                key={page}
                                active={page === unitsData.pagination.currentPage}
                                onClick={() => handlePageChange(page)}
                              >
                                {page}
                              </Pagination.Item>
                            </>
                          );
                        }
                        return (
                          <Pagination.Item
                            key={page}
                            active={page === unitsData.pagination.currentPage}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </Pagination.Item>
                        );
                      })}

                    <Pagination.Next
                      onClick={() =>
                        handlePageChange(unitsData.pagination.currentPage + 1)
                      }
                      disabled={!unitsData.pagination.hasNext}
                    />
                    <Pagination.Last
                      onClick={() =>
                        handlePageChange(unitsData.pagination.totalPages)
                      }
                      disabled={!unitsData.pagination.hasNext}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
