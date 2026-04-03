import { useState } from 'react';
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
  ButtonGroup,
} from 'react-bootstrap';
import {
  BsPeopleFill,
  BsPersonPlus,
  BsUpload,
  BsSearch,
  BsFilter,
  BsX,
  BsDownload,
  BsCloudUpload,
} from 'react-icons/bs';
import { userService } from '@/services';
import type { GetUsersParams } from '@/services/userService';
import { useAuth } from '@/hooks/useAuth';
import { UserImportModal, UserUnitImportWizard, UserUnitExportModal } from '@/components/users';
import { ROLE_LABELS, getRoleColor } from '@/config/roles';

export default function UsersPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<GetUsersParams>({
    societyId: user?.societyId ? parseInt(user.societyId) : undefined,
    page: 1,
    limit: 10,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showImportWizard, setShowImportWizard] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Fetch users with filters
  const {
    data: usersData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['users', filters],
    queryFn: () => userService.getUsers(filters),
    enabled: !!filters.societyId,
  });

  // Handle filter changes
  const handleFilterChange = (key: keyof GetUsersParams, value: string | boolean | number) => {
    setFilters((prev: GetUsersParams) => ({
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
      limit: 10,
    });
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setFilters((prev: GetUsersParams) => ({ ...prev, page: newPage }));
  };

  // Check if any filters are applied
  const hasActiveFilters = Boolean(filters.search || filters.role || filters.isActive !== undefined);

  return (
    <Container fluid>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <BsPeopleFill size={28} className="text-primary" />
          <h4 className="mb-0">User Management</h4>
        </div>
        <div className="d-flex gap-2">
          <ButtonGroup>
            <Button variant="success" onClick={() => setShowImportModal(true)}>
              <BsUpload className="me-2" />
              Quick Import
            </Button>
            <Button variant="info" onClick={() => setShowImportWizard(true)}>
              <BsCloudUpload className="me-2" />
              Import with Units
            </Button>
          </ButtonGroup>
          <Button variant="outline-secondary" onClick={() => setShowExportModal(true)}>
            <BsDownload className="me-2" />
            Export
          </Button>
          <Button variant="primary">
            <BsPersonPlus className="me-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="mb-4 border-0 shadow-sm">
        <Card.Body>
          <Row className="g-3">
            {/* Search */}
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <BsSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search by name, username, email, or mobile..."
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
                {filters.search && (
                  <Button
                    variant="outline-secondary"
                    onClick={() => handleFilterChange('search', '')}
                  >
                    <BsX size={20} />
                  </Button>
                )}
              </InputGroup>
            </Col>

            {/* Filter Toggle */}
            <Col md={6} className="d-flex justify-content-end align-items-center gap-2">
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
                    <Form.Label className="small text-muted">Role</Form.Label>
                    <Form.Select
                      value={filters.role || ''}
                      onChange={(e) => handleFilterChange('role', e.target.value)}
                    >
                      <option value="">All Roles</option>
                      <option value="SuperAdmin">Super Admin</option>
                      <option value="SocietyAdmin">Society Admin</option>
                      <option value="Accountant">Accountant</option>
                      <option value="MaintenanceStaff">Maintenance Staff</option>
                      <option value="SecurityGuard">Security Guard</option>
                      <option value="Resident">Resident</option>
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
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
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
          <Alert.Heading>Error loading users</Alert.Heading>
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
          <p className="text-muted mt-3">Loading users...</p>
        </div>
      )}

      {/* Users List */}
      {!isLoading && usersData && (
        <>
          {/* Results Summary */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <p className="text-muted mb-0">
              Showing <strong>{usersData.users.length}</strong> of{' '}
              <strong>{usersData.total}</strong> users
              {hasActiveFilters && ' (filtered)'}
            </p>
          </div>

          {/* Users Table */}
          {usersData.users.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center py-5">
                <BsPeopleFill size={64} className="text-muted mb-3" />
                <h5>No Users Found</h5>
                <p className="text-muted">
                  {hasActiveFilters
                    ? 'Try adjusting your filters or search criteria.'
                    : 'Get started by importing or adding users.'}
                </p>
                {hasActiveFilters ? (
                  <Button variant="outline-primary" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                ) : (
                  <Button variant="success" onClick={() => setShowImportModal(true)}>
                    <BsUpload className="me-2" />
                    Import Users
                  </Button>
                )}
              </Card.Body>
            </Card>
          ) : (
            <>
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                  <div className="table-responsive">
                    <Table hover className="mb-0">
                      <thead className="bg-light">
                        <tr>
                          <th>User</th>
                          <th>Username</th>
                          <th>Mobile</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersData.users.map((userData) => (
                          <tr key={userData.userId}>
                            <td>
                              <div>
                                <strong>{userData.fullName}</strong>
                                {userData.email && (
                                  <div className="small text-muted">{userData.email}</div>
                                )}
                              </div>
                            </td>
                            <td>{userData.username}</td>
                            <td>{userData.mobile}</td>
                            <td>
                              {userData.roles && userData.roles.length > 0 ? (
                                userData.roles.map((role, idx) => (
                                  <Badge key={idx} bg={getRoleColor(role)} className="me-1">
                                    {ROLE_LABELS[role] || role}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-muted">-</span>
                              )}
                            </td>
                            <td>
                              <Badge bg={userData.status === 1 ? 'success' : 'secondary'}>
                                {userData.status === 1 ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td>
                              <Button variant="link" size="sm" className="p-0">
                                Edit
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>

              {/* Pagination */}
              {usersData.totalPages > 1 && (
                <div className="d-flex justify-content-center align-items-center gap-2 mt-4">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    disabled={usersData.page === 1}
                    onClick={() => handlePageChange(usersData.page - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-muted">
                    Page {usersData.page} of {usersData.totalPages}
                  </span>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    disabled={usersData.page === usersData.totalPages}
                    onClick={() => handlePageChange(usersData.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* User Import Modal (Quick Import) */}
      <UserImportModal show={showImportModal} onHide={() => setShowImportModal(false)} />

      {/* User Unit Import Wizard */}
      <UserUnitImportWizard
        show={showImportWizard}
        onHide={() => setShowImportWizard(false)}
      />

      {/* User Unit Export Modal */}
      <UserUnitExportModal
        show={showExportModal}
        onHide={() => setShowExportModal(false)}
      />
    </Container>
  );
}
