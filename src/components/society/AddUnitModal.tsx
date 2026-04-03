import { useEffect } from 'react';
import { Modal, Form, Button, Row, Col, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateUnit } from '@/hooks/useUnitMutations';
import { useAuth } from '@/hooks/useAuth';
import type { Building, Wing } from '../../../api-types';

// Validation schema
const unitSchema = z.object({
  unitNumber: z
    .string()
    .min(1, 'Unit number is required')
    .regex(/^[A-Za-z0-9-/]+$/, 'Unit number can only contain letters, numbers, hyphens, and slashes')
    .max(20, 'Unit number must not exceed 20 characters'),
  buildingId: z.string().optional(),
  wingId: z.string().optional(),
  floor: z
    .number()
    .int('Floor must be a whole number')
    .min(0, 'Floor cannot be negative')
    .max(100, 'Floor cannot exceed 100'),
  unitType: z.string().optional(),
  carpetArea: z
    .number()
    .positive('Carpet area must be positive')
    .optional(),
  builtUpArea: z
    .number()
    .positive('Built-up area must be positive')
    .optional(),
  bedrooms: z
    .number()
    .int('Bedrooms must be a whole number')
    .min(0, 'Bedrooms cannot be negative')
    .max(10, 'Bedrooms cannot exceed 10')
    .optional(),
  bathrooms: z
    .number()
    .int('Bathrooms must be a whole number')
    .min(0, 'Bathrooms cannot be negative')
    .max(10, 'Bathrooms cannot exceed 10')
    .optional(),
});

type UnitFormData = z.infer<typeof unitSchema>;

interface AddUnitModalProps {
  show: boolean;
  onHide: () => void;
  buildings?: Building[];
  wings?: Wing[];
}

export default function AddUnitModal({ show, onHide, buildings = [], wings = [] }: AddUnitModalProps) {
  const { user } = useAuth();
  const createUnit = useCreateUnit();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, touchedFields },
  } = useForm<UnitFormData>({
    resolver: zodResolver(unitSchema),
    defaultValues: {
      unitNumber: '',
      buildingId: '',
      wingId: '',
      floor: 0,
      unitType: '',
      carpetArea: undefined,
      builtUpArea: undefined,
      bedrooms: undefined,
      bathrooms: undefined,
    },
    mode: 'onChange',
  });

  const selectedBuildingId = watch('buildingId');
  const selectedBuilding = buildings.find((b) => b.buildingId === selectedBuildingId);
  const availableWings = selectedBuilding?.wings || wings.filter((w) => w.buildingId === selectedBuildingId);

  // Reset form when modal is closed
  useEffect(() => {
    if (!show) {
      reset();
    }
  }, [show, reset]);

  const onSubmit = async (data: UnitFormData) => {
    if (!user?.societyId) {
      return;
    }

    // Transform empty strings to undefined for optional number fields
    const unitData = {
      societyId: user.societyId,
      unitNumber: data.unitNumber,
      buildingId: data.buildingId || undefined,
      wingId: data.wingId || undefined,
      floor: data.floor,
      unitType: data.unitType || undefined,
      carpetArea: data.carpetArea || undefined,
      builtUpArea: data.builtUpArea || undefined,
      bedrooms: data.bedrooms || undefined,
      bathrooms: data.bathrooms || undefined,
    };

    await createUnit.mutateAsync(unitData);
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Add New Unit</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Body>
          <Row className="g-3">
            {/* Unit Number - Required */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Unit Number <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g., 101, A-202, B/305"
                  autoFocus
                  isInvalid={!!errors.unitNumber}
                  isValid={touchedFields.unitNumber && !errors.unitNumber && !!watch('unitNumber')}
                  {...register('unitNumber')}
                />
                <Form.Control.Feedback type="invalid">{errors.unitNumber?.message}</Form.Control.Feedback>
                <Form.Control.Feedback type="valid">Valid unit number</Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Floor - Required */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Floor <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  placeholder="e.g., 0, 1, 2"
                  min={0}
                  max={100}
                  isInvalid={!!errors.floor}
                  isValid={touchedFields.floor && !errors.floor}
                  {...register('floor', { valueAsNumber: true })}
                />
                <Form.Control.Feedback type="invalid">{errors.floor?.message}</Form.Control.Feedback>
                <Form.Text className="text-muted">Ground floor = 0</Form.Text>
              </Form.Group>
            </Col>

            {/* Building - Optional */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Building</Form.Label>
                <Form.Select {...register('buildingId')}>
                  <option value="">Select building (optional)</option>
                  {buildings.map((building) => (
                    <option key={building.buildingId} value={building.buildingId}>
                      {building.name} {building.buildingNumber && `(${building.buildingNumber})`}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            {/* Wing - Optional, depends on building */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Wing</Form.Label>
                <Form.Select {...register('wingId')} disabled={!selectedBuildingId && availableWings.length === 0}>
                  <option value="">Select wing (optional)</option>
                  {availableWings.map((wing) => (
                    <option key={wing.wingId} value={wing.wingId}>
                      {wing.name} {wing.wingCode && `(${wing.wingCode})`}
                    </option>
                  ))}
                </Form.Select>
                {!selectedBuildingId && (
                  <Form.Text className="text-muted">Select a building first</Form.Text>
                )}
              </Form.Group>
            </Col>

            {/* Unit Type - Optional */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Unit Type</Form.Label>
                <Form.Select {...register('unitType')}>
                  <option value="">Select type (optional)</option>
                  <option value="1RK">1 RK</option>
                  <option value="1BHK">1 BHK</option>
                  <option value="2BHK">2 BHK</option>
                  <option value="3BHK">3 BHK</option>
                  <option value="4BHK">4 BHK</option>
                  <option value="5BHK">5 BHK</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Studio">Studio</option>
                  <option value="Commercial">Commercial</option>
                </Form.Select>
              </Form.Group>
            </Col>

            {/* Bedrooms - Optional */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Bedrooms</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="e.g., 2"
                  min={0}
                  max={10}
                  isInvalid={!!errors.bedrooms}
                  {...register('bedrooms', { 
                    setValueAs: (v) => (v === '' ? undefined : parseInt(v, 10)),
                  })}
                />
                <Form.Control.Feedback type="invalid">{errors.bedrooms?.message}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Bathrooms - Optional */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Bathrooms</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="e.g., 2"
                  min={0}
                  max={10}
                  isInvalid={!!errors.bathrooms}
                  {...register('bathrooms', {
                    setValueAs: (v) => (v === '' ? undefined : parseInt(v, 10)),
                  })}
                />
                <Form.Control.Feedback type="invalid">{errors.bathrooms?.message}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Carpet Area - Optional */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Carpet Area (sq ft)</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="e.g., 850"
                  min={0}
                  step={0.01}
                  isInvalid={!!errors.carpetArea}
                  {...register('carpetArea', {
                    setValueAs: (v) => (v === '' ? undefined : parseFloat(v)),
                  })}
                />
                <Form.Control.Feedback type="invalid">{errors.carpetArea?.message}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Built-up Area - Optional */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Built-up Area (sq ft)</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="e.g., 1000"
                  min={0}
                  step={0.01}
                  isInvalid={!!errors.builtUpArea}
                  {...register('builtUpArea', {
                    setValueAs: (v) => (v === '' ? undefined : parseFloat(v)),
                  })}
                />
                <Form.Control.Feedback type="invalid">{errors.builtUpArea?.message}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={createUnit.isPending}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={createUnit.isPending}>
            {createUnit.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Creating...
              </>
            ) : (
              'Create Unit'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
