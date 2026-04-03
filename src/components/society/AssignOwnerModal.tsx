import { useEffect, useState } from 'react';
import { Modal, Form, Button, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { useAssignUnitMember } from '@/hooks/useUnitMemberMutations';
import { useAuth } from '@/hooks/useAuth';
import type { Unit, User } from '../../../api-types';
import apiClient from '@/services/apiClient';

// Validation schema
const assignOwnerSchema = z.object({
  userId: z.string().min(1, 'Please select a user'),
  relationType: z.enum(['Owner', 'Tenant', 'Family', 'Other']).refine((val) => val, {
    message: 'Please select relationship type',
  }),
  isPrimary: z.boolean(),
  moveInDate: z.string().optional(),
});

type AssignOwnerFormData = z.infer<typeof assignOwnerSchema>;

interface AssignOwnerModalProps {
  show: boolean;
  onHide: () => void;
  unit: Unit | null;
}

export default function AssignOwnerModal({ show, onHide, unit }: AssignOwnerModalProps) {
  const { user: currentUser } = useAuth();
  const assignMember = useAssignUnitMember();
  const [searchTerm, setSearchTerm] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, touchedFields },
  } = useForm<AssignOwnerFormData>({
    resolver: zodResolver(assignOwnerSchema),
    defaultValues: {
      userId: '',
      relationType: 'Owner',
      isPrimary: true,
      moveInDate: undefined,
    },
    mode: 'onChange',
  });

  const selectedRelationType = watch('relationType');
  const isPrimary = watch('isPrimary');

  // Fetch users from the society
  const {
    data: usersData,
    isLoading: isLoadingUsers,
    error: usersError,
  } = useQuery({
    queryKey: ['users', currentUser?.societyId, searchTerm],
    queryFn: async () => {
      const response = await apiClient.get<{
        success: boolean;
        data: { users: User[]; total: number };
      }>('/api/users', {
        params: {
          societyId: currentUser?.societyId,
          searchTerm: searchTerm || undefined,
          pageSize: 50,
        },
      });
      return response.data.data;
    },
    enabled: show && !!currentUser?.societyId,
  });

  // Reset form when modal is closed
  useEffect(() => {
    if (!show) {
      reset();
      setSearchTerm('');
    }
  }, [show, reset]);

  // Auto-check isPrimary when Owner is selected
  useEffect(() => {
    if (selectedRelationType === 'Owner') {
      setValue('isPrimary', true);
    }
  }, [selectedRelationType, setValue]);

  const onSubmit = async (data: AssignOwnerFormData) => {
    if (!unit) return;

    await assignMember.mutateAsync({
      unitId: unit.unitId,
      userId: data.userId,
      relationType: data.relationType,
      isPrimary: data.isPrimary,
      moveInDate: data.moveInDate || undefined,
    });
    onHide();
  };

  if (!unit) return null;

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          Assign {isPrimary ? 'Primary Owner' : 'Member'} to Unit {unit.unitNumber}
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Body>
          {/* Unit Info */}
          <Alert variant="info" className="mb-4">
            <div className="d-flex justify-content-between">
              <div>
                <strong>Unit:</strong> {unit.unitNumber}
              </div>
              <div>
                <strong>Floor:</strong> {unit.floor}
              </div>
              {unit.unitType && (
                <div>
                  <strong>Type:</strong> {unit.unitType}
                </div>
              )}
            </div>
          </Alert>

          <Row className="g-3">
            {/* User Selection */}
            <Col md={12}>
              <Form.Group>
                <Form.Label>
                  Select User <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search by name, mobile, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mb-2"
                />
                <Form.Select
                  {...register('userId')}
                  isInvalid={!!errors.userId}
                  isValid={touchedFields.userId && !errors.userId}
                  size="lg"
                  style={{ maxHeight: '200px' }}
                >
                  <option value="">-- Select User --</option>
                  {isLoadingUsers ? (
                    <option disabled>Loading users...</option>
                  ) : usersError ? (
                    <option disabled>Error loading users</option>
                  ) : (
                    usersData?.users.map((user) => (
                      <option key={user.userId} value={user.userId}>
                        {user.fullName} ({user.mobile})
                        {user.email && ` - ${user.email}`}
                      </option>
                    ))
                  )}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.userId?.message}</Form.Control.Feedback>
                <Form.Text className="text-muted">
                  {usersData?.total ? `${usersData.total} users found` : 'No users found'}
                </Form.Text>
              </Form.Group>
            </Col>

            {/* Relationship Type */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Relationship Type <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  {...register('relationType')}
                  isInvalid={!!errors.relationType}
                  isValid={touchedFields.relationType && !errors.relationType}
                >
                  <option value="Owner">Owner</option>
                  <option value="Tenant">Tenant</option>
                  <option value="Family">Family Member</option>
                  <option value="Other">Other</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.relationType?.message}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Is Primary */}
            <Col md={6}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Check
                  type="checkbox"
                  label="Set as Primary Owner/Contact"
                  {...register('isPrimary')}
                  disabled={selectedRelationType === 'Owner'} // Always true for Owner
                  className="mt-2"
                />
                <Form.Text className="text-muted d-block">
                  {selectedRelationType === 'Owner'
                    ? 'Owners are automatically set as primary'
                    : 'Primary contact receives all official communications'}
                </Form.Text>
              </Form.Group>
            </Col>

            {/* Move-in Date */}
            <Col md={12}>
              <Form.Group>
                <Form.Label>Move-in Date (Optional)</Form.Label>
                <Form.Control
                  type="date"
                  {...register('moveInDate')}
                  max={new Date().toISOString().split('T')[0]}
                />
                <Form.Text className="text-muted">Leave blank if moving in today or date unknown</Form.Text>
              </Form.Group>
            </Col>
          </Row>

          {/* Warning for existing primary owner */}
          {unit.primaryOwner && isPrimary && selectedRelationType === 'Owner' && (
            <Alert variant="warning" className="mt-3">
              <strong>Note:</strong> Unit already has a primary owner ({unit.primaryOwner.fullName}). Assigning a
              new primary owner may update the unit's primary contact.
            </Alert>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={assignMember.isPending}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={assignMember.isPending}>
            {assignMember.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Assigning...
              </>
            ) : (
              `Assign ${isPrimary ? 'Primary Owner' : 'Member'}`
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
