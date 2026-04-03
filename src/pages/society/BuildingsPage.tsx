import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Badge,
  Spinner,
  Alert,
  InputGroup,
  ButtonGroup,
} from 'react-bootstrap';
import { 
  BsBuilding, 
  BsSearch, 
  BsFilter, 
  BsX,
  BsHouseDoor,
  BsLayers,
  BsDoorClosed,
  BsPlusCircle,
} from 'react-icons/bs';
import { societyService } from '@/services';
import type { GetBuildingsParams } from '@/services/societyService';
import type { Building } from '../../../api-types';
import { useAuth } from '@/hooks/useAuth';
import { AddUnitModal, UnitsListModal } from '@/components/society';

export default function BuildingsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<GetBuildingsParams>({
    societyId: user?.societyId,
    page: 1,
    limit: 10,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [showUnitsModal, setShowUnitsModal] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);

  // Fetch buildings with filters
  const {
    data: buildingsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['buildings', filters],
    queryFn: () => societyService.getBuildings(filters),
    enabled: !!filters.societyId,
  });

  // Handle filter changes
  const handleFilterChange = (key: keyof GetBuildingsParams, value: string | boolean | number) => {
    setFilters((prev: GetBuildingsParams) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: 1, // Reset to first page when filters change
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      societyId: user?.societyId,
      page: 1,
      limit: 10,
    });
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setFilters((prev: GetBuildingsParams) => ({ ...prev, page: newPage }));
  };

  // Check if any filters are applied
  const hasActiveFilters = Boolean(
    filters.unitNumber || filters.wingId || filters.buildingType || filters.isActive !== undefined
  );

  // Handle view units
  const handleViewUnits = (building: Building) => {
    setSelectedBuilding(building);
    setShowUnitsModal(true);
  };

  // Handle close units modal
  const handleCloseUnitsModal = () => {
    setShowUnitsModal(false);
    setSelectedBuilding(null);
  };

  return (
    <Container fluid>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <BsBuilding size={28} className="text-primary" />
          <h4 className="mb-0">Buildings & Units</h4>
        </div>
        <ButtonGroup>
          <Button variant="primary" onClick={() => setShowAddUnitModal(true)}>
            <BsPlusCircle className="me-2" />
            Add Unit
          </Button>
          <Button variant="outline-primary">
            <BsHouseDoor className="me-2" />
            Add Building
          </Button>
        </ButtonGroup>
      </div>

      {/* Search and Filter Bar */}
      <Card className="mb-4 border-0 shadow-sm">
        <Card.Body>
          <Row className="g-3">
            {/* Search by Unit Number */}
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text>
                  <BsSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search by unit number..."
                  value={filters.unitNumber || ''}
                  onChange={(e) => handleFilterChange('unitNumber', e.target.value)}
                />
                {filters.unitNumber && (
                  <Button
                    variant="outline-secondary"
                    onClick={() => handleFilterChange('unitNumber', '')}
                  >
                    <BsX size={20} />
                  </Button>
                )}
              </InputGroup>
            </Col>

            {/* Filter Toggle */}
            <Col md={8} className="d-flex justify-content-end align-items-center gap-2">
              <Button
                variant={showFilters ? 'primary' : 'outline-primary'}
                onClick={() => setShowFilters(!showFilters)}
              >
                <BsFilter className="me-2" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </Button>
              {hasActiveFilters && (
                <Button variant="outline-secondary" onClick={clearFilters}>
                  <BsX className="me-1" />
                  Clear Filters
                </Button>
              )}
            </Col>

            {/* Advanced Filters */}
            {showFilters && (
              <>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="small text-muted">Building Type</Form.Label>
                    <Form.Select
                      value={filters.buildingType || ''}
                      onChange={(e) => handleFilterChange('buildingType', e.target.value)}
                    >
                      <option value="">All Types</option>
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Mixed">Mixed Use</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="small text-muted">Status</Form.Label>
                    <Form.Select
                      value={filters.isActive === undefined ? '' : filters.isActive.toString()}
                      onChange={(e) =>
                        handleFilterChange(
                          'isActive',
                          e.target.value === '' ? '' : e.target.value === 'true'
                        )
                      }
                    >
                      <option value="">All Status</option>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="small text-muted">Items per page</Form.Label>
                    <Form.Select
                      value={filters.limit}
                      onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                    >
                      <option value="5">5</option>
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </>
            )}
          </Row>
        </Card.Body>
      </Card>

      {/* Error State */}
      {error && (
        <Alert variant="danger">
          <Alert.Heading>Error loading buildings</Alert.Heading>
          <p>{error instanceof Error ? error.message : 'An unexpected error occurred'}</p>
          <Button variant="outline-danger" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="text-muted mt-3">Loading buildings...</p>
        </div>
      )}

      {/* Buildings List */}
      {!isLoading && buildingsData && (
        <>
          {/* Results Summary */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <p className="text-muted mb-0">
              Showing <strong>{buildingsData.buildings.length}</strong> of{' '}
              <strong>{buildingsData.total}</strong> buildings
              {hasActiveFilters && ' (filtered)'}
            </p>
            {hasActiveFilters && (
              <Badge bg="info" pill>
                {Object.keys(filters).filter(
                  (k) => 
                    k !== 'societyId' && 
                    k !== 'page' && 
                    k !== 'limit' && 
                    filters[k as keyof GetBuildingsParams] !== undefined
                ).length}{' '}
                filter(s) applied
              </Badge>
            )}
          </div>

          {/* Empty State */}
          {buildingsData.buildings.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center py-5">
                <BsBuilding size={64} className="text-muted mb-3" />
                <h5>No Buildings Found</h5>
                <p className="text-muted">
                  {hasActiveFilters
                    ? 'Try adjusting your filters or search criteria.'
                    : 'Get started by adding your first building.'}
                </p>
                {hasActiveFilters ? (
                  <Button variant="outline-primary" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                ) : (
                  <Button variant="primary">
                    <BsHouseDoor className="me-2" />
                    Add Building
                  </Button>
                )}
              </Card.Body>
            </Card>
          ) : (
            <>
              {/* Buildings Table */}
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                  <div className="table-responsive">
                    <Table hover className="mb-0">
                      <thead className="bg-light">
                        <tr>
                          <th>Building Name</th>
                          <th>Building #</th>
                          <th>Type</th>
                          <th className="text-center">
                            <BsLayers className="me-1" />
                            Floors
                          </th>
                          <th className="text-center">
                            <BsHouseDoor className="me-1" />
                            Wings
                          </th>
                          <th className="text-center">
                            <BsDoorClosed className="me-1" />
                            Units
                          </th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {buildingsData.buildings.map((building) => (
                          <tr key={building.buildingId}>
                            <td>
                              <strong>{building.name}</strong>
                              {building.description && (
                                <div className="small text-muted">{building.description}</div>
                              )}
                            </td>
                            <td>{building.buildingNumber || '-'}</td>
                            <td>
                              {building.buildingType && (
                                <Badge
                                  bg={
                                    building.buildingType === 'Residential'
                                      ? 'primary'
                                      : building.buildingType === 'Commercial'
                                      ? 'success'
                                      : 'info'
                                  }
                                >
                                  {building.buildingType}
                                </Badge>
                              )}
                            </td>
                            <td className="text-center">{building.totalFloors}</td>
                            <td className="text-center">{building.totalWings}</td>
                            <td className="text-center">
                              <strong>{building.totalUnits}</strong>
                            </td>
                            <td>
                              <Badge bg={building.isActive ? 'success' : 'secondary'}>
                                {building.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td>
                              <ButtonGroup size="sm">
                                <Button 
                                  variant="outline-primary" 
                                  onClick={() => handleViewUnits(building)}
                                >
                                  <BsDoorClosed className="me-1" />
                                  View Units
                                </Button>
                              </ButtonGroup>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>

              {/* Pagination */}
              {buildingsData.totalPages > 1 && (
                <div className="d-flex justify-content-center align-items-center gap-2 mt-4">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    disabled={buildingsData.page === 1}
                    onClick={() => handlePageChange(buildingsData.page - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-muted">
                    Page {buildingsData.page} of {buildingsData.totalPages}
                  </span>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    disabled={buildingsData.page === buildingsData.totalPages}
                    onClick={() => handlePageChange(buildingsData.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Add Unit Modal */}
      <AddUnitModal
        show={showAddUnitModal}
        onHide={() => setShowAddUnitModal(false)}
        buildings={buildingsData?.buildings || []}
      />

      {/* Units List Modal (with Assign Owner) */}
      <UnitsListModal
        show={showUnitsModal}
        onHide={handleCloseUnitsModal}
        building={selectedBuilding}
      />
    </Container>
  );
}
