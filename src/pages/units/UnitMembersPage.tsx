import { useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Alert } from 'react-bootstrap';
import { BsPlus, BsPencil, BsTrash, BsStar, BsStarFill, BsArrowLeft } from 'react-icons/bs';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { unitService } from '@/services';
import UnitMemberForm from '@/components/units/UnitMemberForm';
import type { UnitMember } from '../../../api-types';

const UnitMembersPage = () => {
  const { unitId } = useParams<{ unitId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState<UnitMember | null>(null);

  // Fetch unit details
  const { data: unit, isLoading: unitLoading } = useQuery({
    queryKey: ['unit', unitId],
    queryFn: () => unitService.getUnitById(unitId!),
    enabled: !!unitId,
  });

  // Fetch unit members
  const { data: membersData, isLoading: membersLoading } = useQuery({
    queryKey: ['unit-members', unitId],
    queryFn: () => unitService.getUnitMembers(unitId!),
    enabled: !!unitId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Remove member mutation
  const removeMutation = useMutation({
    mutationFn: (memberId: string) => unitService.removeUnitMember(unitId!, memberId),
    onSuccess: () => {
      toast.success('Member removed successfully');
      queryClient.invalidateQueries({ queryKey: ['unit-members', unitId] });
      queryClient.invalidateQueries({ queryKey: ['unit', unitId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to remove member: ${error.message}`);
    },
  });

  // Set primary mutation
  const setPrimaryMutation = useMutation({
    mutationFn: (memberId: string) => unitService.setPrimaryMember(unitId!, memberId),
    onSuccess: () => {
      toast.success('Primary member updated');
      queryClient.invalidateQueries({ queryKey: ['unit-members', unitId] });
      queryClient.invalidateQueries({ queryKey: ['unit', unitId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to set primary member: ${error.message}`);
    },
  });

  const handleAddMember = () => {
    setSelectedMember(null);
    setShowForm(true);
  };

  const handleEditMember = (member: UnitMember) => {
    setSelectedMember(member);
    setShowForm(true);
  };

  const handleRemoveMember = (member: UnitMember) => {
    if (window.confirm(`Are you sure you want to remove ${member.user?.fullName || 'this member'}?`)) {
      removeMutation.mutate(member.memberId);
    }
  };

  const handleSetPrimary = (member: UnitMember) => {
    if (window.confirm(`Set ${member.user?.fullName || 'this member'} as the primary member?`)) {
      setPrimaryMutation.mutate(member.memberId);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedMember(null);
  };

  const members = membersData?.members || [];
  const activeMembers = members.filter((m: UnitMember) => m.isActive);
  const inactiveMembers = members.filter((m: UnitMember) => !m.isActive);
  const primaryMember = members.find((m: UnitMember) => m.isPrimary);

  const isLoading = unitLoading || membersLoading;

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => navigate('/units')}
            className="mb-2"
          >
            <BsArrowLeft className="me-2" />
            Back to Units
          </Button>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>Household Members</h2>
              {unit && (
                <p className="text-muted">
                  Unit {unit.unitNumber}
                  {unit.buildingId && ` - Building ${unit.buildingId}`}
                </p>
              )}
            </div>
            <Button variant="primary" size="lg" onClick={handleAddMember}>
              <BsPlus className="fs-4" />
              Add Member
            </Button>
          </div>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="fs-3 fw-bold text-primary">{activeMembers.length}</div>
              <div className="text-muted small">Active Members</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="fs-3 fw-bold text-warning">
                {primaryMember ? 1 : 0}
              </div>
              <div className="text-muted small">Primary Member</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="fs-3 fw-bold text-secondary">{inactiveMembers.length}</div>
              <div className="text-muted small">Inactive Members</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <div className="fs-3 fw-bold">{members.length}</div>
              <div className="text-muted small">Total Members</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Primary Member Alert */}
      {!primaryMember && activeMembers.length > 0 && (
        <Alert variant="warning" className="mb-4">
          <strong>No Primary Member:</strong> This unit doesn't have a designated primary member.
          Please assign one member as primary for better management.
        </Alert>
      )}

      {/* Active Members Table */}
      <Card className="mb-4">
        <Card.Header className="fw-semibold d-flex justify-content-between align-items-center">
          <span>Active Members</span>
          <Badge bg="primary">{activeMembers.length}</Badge>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">Loading members...</div>
          ) : activeMembers.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <div className="mb-3">No active members found</div>
              <Button variant="primary" onClick={handleAddMember}>
                <BsPlus className="me-1" />
                Add First Member
              </Button>
            </div>
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Relationship</th>
                  <th>Move In Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeMembers.map((member: UnitMember) => (
                  <tr key={member.memberId}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {member.isPrimary && (
                          <BsStarFill className="text-warning" title="Primary Member" />
                        )}
                        <div>
                          <div className="fw-semibold">{member.user?.fullName || 'N/A'}</div>
                          {member.isPrimary && (
                            <Badge bg="warning" text="dark" className="small">
                              Primary
                            </Badge>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      {member.user?.mobile && <div>{member.user.mobile}</div>}
                      {member.user?.email && (
                        <div className="small text-muted">{member.user.email}</div>
                      )}
                    </td>
                    <td>
                      <Badge bg="info">{member.relationType}</Badge>
                    </td>
                    <td>
                      {member.moveInDate
                        ? new Date(member.moveInDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td>
                      <Badge bg="success">Active</Badge>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        {!member.isPrimary && (
                          <Button
                            size="sm"
                            variant="outline-warning"
                            onClick={() => handleSetPrimary(member)}
                            title="Set as Primary"
                            disabled={setPrimaryMutation.isPending}
                          >
                            <BsStar />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => handleEditMember(member)}
                          title="Edit"
                        >
                          <BsPencil />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => handleRemoveMember(member)}
                          title="Remove"
                          disabled={removeMutation.isPending}
                        >
                          <BsTrash />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Inactive Members Table */}
      {inactiveMembers.length > 0 && (
        <Card>
          <Card.Header className="fw-semibold d-flex justify-content-between align-items-center">
            <span>Inactive Members</span>
            <Badge bg="secondary">{inactiveMembers.length}</Badge>
          </Card.Header>
          <Card.Body>
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Relationship</th>
                  <th>Move In Date</th>
                  <th>Move Out Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {inactiveMembers.map((member: UnitMember) => (
                  <tr key={member.memberId} className="text-muted">
                    <td>{member.user?.fullName || 'N/A'}</td>
                    <td>
                      {member.user?.mobile && <div>{member.user.mobile}</div>}
                      {member.user?.email && <div className="small">{member.user.email}</div>}
                    </td>
                    <td>
                      <Badge bg="secondary">{member.relationType}</Badge>
                    </td>
                    <td>
                      {member.moveInDate
                        ? new Date(member.moveInDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td>
                      {member.moveOutDate
                        ? new Date(member.moveOutDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td>
                      <Badge bg="secondary">Inactive</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Member Form Modal */}
      <UnitMemberForm
        show={showForm}
        unitId={unitId!}
        member={selectedMember}
        onHide={handleCloseForm}
      />
    </Container>
  );
};

export default UnitMembersPage;
