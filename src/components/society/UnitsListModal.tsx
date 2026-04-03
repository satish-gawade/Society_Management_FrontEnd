import { useState } from 'react';
import { Modal, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { BsDoorClosed, BsPersonPlus, BsPerson } from 'react-icons/bs';
import { societyService } from '@/services';
import type { Building, Unit } from '../../../api-types';
import { AssignOwnerModal } from './';

interface UnitsListModalProps {
  show: boolean;
  onHide: () => void;
  building: Building | null;
}

export default function UnitsListModal({ show, onHide, building }: UnitsListModalProps) {
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [showAssignOwner, setShowAssignOwner] = useState(false);

  // Fetch units for the building
  const {
    data: unitsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['units', building?.buildingId],
    queryFn: () =>
      societyService.getUnits({
        buildingId: building?.buildingId,
        limit: 100,
      }),
    enabled: show && !!building?.buildingId,
  });

  const handleAssignOwner = (unit: Unit) => {
    setSelectedUnit(unit);
    setShowAssignOwner(true);
  };

  const handleCloseAssignOwner = () => {
    setShowAssignOwner(false);
    setSelectedUnit(null);
  };

  if (!building) return null;

  return (
    <>
      <Modal show={show} onHide={onHide} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <BsDoorClosed className="me-2" />
            Units in {building.name}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* Building Info */}
          <Alert variant="info" className="mb-4">
            <div className="d-flex justify-content-between">
              <div>
                <strong>Building:</strong> {building.name}
                {building.buildingNumber && ` (${building.buildingNumber})`}
              </div>
              <div>
                <strong>Total Units:</strong> {building.totalUnits}
              </div>
              <div>
                <strong>Floors:</strong> {building.totalFloors}
              </div>
            </div>
          </Alert>

          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="text-muted mt-3">Loading units...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <Alert variant="danger">
              <Alert.Heading>Error loading units</Alert.Heading>
              <p>{error instanceof Error ? error.message : 'An unexpected error occurred'}</p>
            </Alert>
          )}

          {/* Units Table */}
          {!isLoading && unitsData && (
            <>
              {unitsData.units.length === 0 ? (
                <Alert variant="warning">
                  <p className="mb-0">No units found in this building.</p>
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead className="bg-light">           
                      <tr>
                        <th>Unit #</th>
                        <th>Floor</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Primary Owner</th>
                        <th>Members</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unitsData.units.map((unit) => (
                        <tr key={unit.unitId}>
                          <td>
                            <strong>{unit.unitNumber}</strong>
                          </td>
                          <td>{unit.floor}</td>
                          <td>{unit.unitType || '-'}</td>
                          <td>
                            <Badge
                              bg={
                                unit.occupancyStatus === 'Occupied'
                                  ? 'success'
                                  : unit.occupancyStatus === 'Vacant'
                                  ? 'warning'
                                  : 'secondary'
                              }
                            >
                              {unit.occupancyStatus}
                            </Badge>
                          </td>
                          <td>
                            {unit.primaryOwner ? (
                              <div>
                                <BsPerson className="me-1" />
                                {unit.primaryOwner.fullName}
                                <div className="small text-muted">{unit.primaryOwner.mobile}</div>
                              </div>
                            ) : (
                              <span className="text-muted">Not assigned</span>
                            )}
                          </td>
                          <td>
                            {unit.members && unit.members.length > 0 ? (
                              <Badge bg="info" pill>
                                {unit.members.length}
                              </Badge>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleAssignOwner(unit)}
                            >
                              <BsPersonPlus className="me-1" />
                              {unit.primaryOwner ? 'Change' : 'Assign'} Owner
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Assign Owner Modal */}
      <AssignOwnerModal
        show={showAssignOwner}
        onHide={handleCloseAssignOwner}
        unit={selectedUnit}
      />
    </>
  );
}
