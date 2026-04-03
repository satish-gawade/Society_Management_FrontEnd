import { useState, useEffect } from 'react';
import { Form, Badge, Alert, Spinner } from 'react-bootstrap';
import { BsX, BsPersonFill, BsBuilding, BsGrid3X3, BsHouseDoor } from 'react-icons/bs';
import { useQuery } from '@tanstack/react-query';
import { societyService, unitService, messagingService } from '@/services';
import type { AudiencePreview } from '../../../api-types';

interface AudienceSelectorProps {
  targetType: string;
  selectedBuildings: string[];
  selectedWings: string[];
  selectedUnits: string[];
  selectedUsers: string[];
  onTargetTypeChange: (type: string) => void;
  onBuildingsChange: (buildingIds: string[]) => void;
  onWingsChange: (wingIds: string[]) => void;
  onUnitsChange: (unitIds: string[]) => void;
  onUsersChange: (userIds: string[]) => void; // eslint-disable-line @typescript-eslint/no-unused-vars
}

const AudienceSelector = ({
  targetType,
  selectedBuildings,
  selectedWings,
  selectedUnits,
  selectedUsers,
  onTargetTypeChange,
  onBuildingsChange,
  onWingsChange,
  onUnitsChange,
  // onUsersChange - Reserved for future user selector implementation
}: AudienceSelectorProps) => {
  const [preview, setPreview] = useState<AudiencePreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Fetch buildings
  const { data: buildings } = useQuery({
    queryKey: ['buildings'],
    queryFn: () => societyService.getBuildings(),
  });

  // Fetch wings for selected buildings
  const { data: wingsData } = useQuery({
    queryKey: ['wings', selectedBuildings],
    queryFn: async () => {
      if (selectedBuildings.length === 0) return [];
      const allWings = await Promise.all(
        selectedBuildings.map((buildingId) => societyService.getWings({ buildingId }))
      );
      return allWings.flat();
    },
    enabled: selectedBuildings.length > 0 && targetType === 'Wings',
  });

  // Fetch units based on selection
  const { data: unitsData } = useQuery({
    queryKey: ['units', targetType, selectedBuildings, selectedWings],
    queryFn: async () => {
      if (targetType === 'Buildings' && selectedBuildings.length > 0) {
        const response = await unitService.getUnits({ buildingId: selectedBuildings[0] });
        return response.units;
      }
      if (targetType === 'Wings' && selectedWings.length > 0) {
        const response = await unitService.getUnits({ wingId: selectedWings[0] });
        return response.units;
      }
      if (targetType === 'Units') {
        const response = await unitService.getUnits({});
        return response.units;
      }
      return [];
    },
    enabled: targetType === 'Buildings' || targetType === 'Wings' || targetType === 'Units',
  });

  // Load audience preview
  useEffect(() => {
    const loadPreview = async () => {
      if (targetType === 'All') {
        setLoadingPreview(true);
        try {
          const data = await messagingService.previewAudience({ targetType: 'All' });
          setPreview(data);
        } catch (error) {
          console.error('Failed to load preview:', error);
        } finally {
          setLoadingPreview(false);
        }
        return;
      }

      const hasSelection =
        selectedBuildings.length > 0 ||
        selectedWings.length > 0 ||
        selectedUnits.length > 0 ||
        selectedUsers.length > 0;

      if (!hasSelection) {
        setPreview(null);
        return;
      }

      setLoadingPreview(true);
      try {
        const data = await messagingService.previewAudience({
          targetType,
          targetBuildingIds: selectedBuildings.length > 0 ? selectedBuildings : undefined,
          targetWingIds: selectedWings.length > 0 ? selectedWings : undefined,
          targetUnitIds: selectedUnits.length > 0 ? selectedUnits : undefined,
          targetUserIds: selectedUsers.length > 0 ? selectedUsers : undefined,
        });
        setPreview(data);
      } catch (error) {
        console.error('Failed to load preview:', error);
        setPreview(null);
      } finally {
        setLoadingPreview(false);
      }
    };

    loadPreview();
  }, [targetType, selectedBuildings, selectedWings, selectedUnits, selectedUsers]);

  const handleBuildingToggle = (buildingId: string) => {
    if (selectedBuildings.includes(buildingId)) {
      onBuildingsChange(selectedBuildings.filter((id) => id !== buildingId));
    } else {
      onBuildingsChange([...selectedBuildings, buildingId]);
    }
  };

  const handleWingToggle = (wingId: string) => {
    if (selectedWings.includes(wingId)) {
      onWingsChange(selectedWings.filter((id) => id !== wingId));
    } else {
      onWingsChange([...selectedWings, wingId]);
    }
  };

  const handleUnitToggle = (unitId: string) => {
    if (selectedUnits.includes(unitId)) {
      onUnitsChange(selectedUnits.filter((id) => id !== unitId));
    } else {
      onUnitsChange([...selectedUnits, unitId]);
    }
  };

  return (
    <div>
      <Form.Group className="mb-3">
        <Form.Label className="fw-semibold">
          <BsPersonFill className="me-2" />
          Target Audience
        </Form.Label>
        <Form.Select value={targetType} onChange={(e) => onTargetTypeChange(e.target.value)}>
          <option value="All">All Residents</option>
          <option value="Buildings">Specific Buildings</option>
          <option value="Wings">Specific Wings</option>
          <option value="Units">Specific Units</option>
          <option value="Users">Specific Users</option>
        </Form.Select>
      </Form.Group>

      {/* Building Selector */}
      {targetType === 'Buildings' && (
        <Form.Group className="mb-3">
          <Form.Label>
            <BsBuilding className="me-2" />
            Select Buildings
          </Form.Label>
          <div className="border rounded p-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {buildings?.buildings?.map((building) => (
              <Form.Check
                key={building.buildingId}
                type="checkbox"
                id={`building-${building.buildingId}`}
                label={`${building.name} (${building.totalUnits} units)`}
                checked={selectedBuildings.includes(building.buildingId)}
                onChange={() => handleBuildingToggle(building.buildingId)}
                className="mb-2"
              />
            ))}
          </div>
          {selectedBuildings.length > 0 && (
            <div className="mt-2">
              {selectedBuildings.map((buildingId) => {
                const building = buildings?.buildings?.find((b) => b.buildingId === buildingId);
                return (
                  <Badge key={buildingId} bg="primary" className="me-2 mb-2">
                    {building?.name}
                    <BsX
                      className="ms-1"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleBuildingToggle(buildingId)}
                    />
                  </Badge>
                );
              })}
            </div>
          )}
        </Form.Group>
      )}

      {/* Wing Selector */}
      {targetType === 'Wings' && (
        <>
          <Form.Group className="mb-3">
            <Form.Label>
              <BsBuilding className="me-2" />
              First, Select Buildings
            </Form.Label>
            <div className="border rounded p-3" style={{ maxHeight: '150px', overflowY: 'auto' }}>
              {buildings?.buildings?.map((building) => (
                <Form.Check
                  key={building.buildingId}
                  type="checkbox"
                  id={`building-${building.buildingId}`}
                  label={building.name}
                  checked={selectedBuildings.includes(building.buildingId)}
                  onChange={() => handleBuildingToggle(building.buildingId)}
                  className="mb-2"
                />
              ))}
            </div>
          </Form.Group>

          {selectedBuildings.length > 0 && wingsData && wingsData.length > 0 && (
            <Form.Group className="mb-3">
              <Form.Label>
                <BsGrid3X3 className="me-2" />
                Select Wings
              </Form.Label>
              <div
                className="border rounded p-3"
                style={{ maxHeight: '200px', overflowY: 'auto' }}
              >
                {wingsData.map((wing) => (
                  <Form.Check
                    key={wing.wingId}
                    type="checkbox"
                    id={`wing-${wing.wingId}`}
                    label={`${wing.name} (${wing.totalUnits} units)`}
                    checked={selectedWings.includes(wing.wingId)}
                    onChange={() => handleWingToggle(wing.wingId)}
                    className="mb-2"
                  />
                ))}
              </div>
              {selectedWings.length > 0 && (
                <div className="mt-2">
                  {selectedWings.map((wingId) => {
                    const wing = wingsData.find((w) => w.wingId === wingId);
                    return (
                      <Badge key={wingId} bg="primary" className="me-2 mb-2">
                        {wing?.name}
                        <BsX
                          className="ms-1"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleWingToggle(wingId)}
                        />
                      </Badge>
                    );
                  })}
                </div>
              )}
            </Form.Group>
          )}
        </>
      )}

      {/* Unit Selector */}
      {targetType === 'Units' && unitsData && (
        <Form.Group className="mb-3">
          <Form.Label>
            <BsHouseDoor className="me-2" />
            Select Units
          </Form.Label>
          <div className="border rounded p-3" style={{ maxHeight: '250px', overflowY: 'auto' }}>
            {unitsData.map((unit) => (
              <Form.Check
                key={unit.unitId}
                type="checkbox"
                id={`unit-${unit.unitId}`}
                label={unit.unitNumber}
                checked={selectedUnits.includes(unit.unitId)}
                onChange={() => handleUnitToggle(unit.unitId)}
                className="mb-2"
              />
            ))}
          </div>
          {selectedUnits.length > 0 && (
            <div className="mt-2">
              {selectedUnits.map((unitId) => {
                const unit = unitsData.find((u) => u.unitId === unitId);
                return (
                  <Badge key={unitId} bg="primary" className="me-2 mb-2">
                    {unit?.unitNumber}
                    <BsX
                      className="ms-1"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleUnitToggle(unitId)}
                    />
                  </Badge>
                );
              })}
            </div>
          )}
        </Form.Group>
      )}

      {/* Audience Preview */}
      {loadingPreview ? (
        <Alert variant="info" className="d-flex align-items-center">
          <Spinner animation="border" size="sm" className="me-2" />
          Loading audience preview...
        </Alert>
      ) : preview ? (
        <Alert variant="success">
          <div className="fw-semibold mb-2">
            <BsPersonFill className="me-2" />
            Target Audience: {preview.totalRecipients} Recipients
          </div>
          {preview.recipientBreakdown.buildings && (
            <div className="small">
              <strong>Buildings:</strong>{' '}
              {preview.recipientBreakdown.buildings.map((b) => b.buildingName).join(', ')}
            </div>
          )}
          {preview.recipientBreakdown.wings && (
            <div className="small">
              <strong>Wings:</strong>{' '}
              {preview.recipientBreakdown.wings.map((w) => w.wingName).join(', ')}
            </div>
          )}
          {preview.recipientBreakdown.units && preview.recipientBreakdown.units.length <= 10 && (
            <div className="small">
              <strong>Units:</strong>{' '}
              {preview.recipientBreakdown.units.map((u) => u.unitNumber).join(', ')}
            </div>
          )}
        </Alert>
      ) : null}
    </div>
  );
};

export default AudienceSelector;
