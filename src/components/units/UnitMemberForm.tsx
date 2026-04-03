import { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { unitService, userService } from '@/services';
import type { UnitMember, CreateUnitMemberRequest, UpdateUnitMemberRequest } from '../../../api-types';

interface UnitMemberFormProps {
  show: boolean;
  unitId: string;
  member: UnitMember | null;
  onHide: () => void;
}

interface MemberFormData {
  userId: string;
  relationType: string;
  isPrimary: boolean;
  moveInDate: string;
}

const RELATION_TYPES = [
  'Owner',
  'Tenant',
  'Spouse',
  'Child',
  'Parent',
  'Sibling',
  'Relative',
  'Domestic Help',
  'Other',
];

const UnitMemberForm = ({ show, unitId, member, onHide }: UnitMemberFormProps) => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MemberFormData>({
    defaultValues: {
      userId: '',
      relationType: 'Spouse',
      isPrimary: false,
      moveInDate: new Date().toISOString().split('T')[0],
    },
  });

  const selectedUserId = watch('userId');

  // Fetch users for selection
  const { data: usersData } = useQuery({
    queryKey: ['users', searchTerm],
    queryFn: () =>
      userService.getUsers({
        search: searchTerm,
        page: 1,
        limit: 50,
      }),
    enabled: show && !member,
  });

  // Fetch unit members to check for existing primary
  const { data: membersData } = useQuery({
    queryKey: ['unit-members', unitId],
    queryFn: () => unitService.getUnitMembers(unitId),
    enabled: show,
  });

  const hasPrimaryMember = membersData?.members?.some(
    (m) => m.isPrimary && m.memberId !== member?.memberId
  );

  // Reset form when member changes
  useEffect(() => {
    if (member) {
      setValue('userId', member.userId);
      setValue('relationType', member.relationType);
      setValue('isPrimary', member.isPrimary);
      setValue('moveInDate', member.moveInDate?.split('T')[0] || '');
    } else {
      reset({
        userId: '',
        relationType: 'Spouse',
        isPrimary: false,
        moveInDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [member, setValue, reset]);

  // Add member mutation
  const addMutation = useMutation({
    mutationFn: (data: CreateUnitMemberRequest) => unitService.addUnitMember(data),
    onSuccess: () => {
      toast.success('Member added successfully');
      queryClient.invalidateQueries({ queryKey: ['unit-members', unitId] });
      queryClient.invalidateQueries({ queryKey: ['unit', unitId] });
      onHide();
    },
    onError: (error: Error) => {
      toast.error(`Failed to add member: ${error.message}`);
    },
  });

  // Update member mutation
  const updateMutation = useMutation({
    mutationFn: (data: { memberId: string; updates: UpdateUnitMemberRequest }) =>
      unitService.updateUnitMember(unitId, data.memberId, data.updates),
    onSuccess: () => {
      toast.success('Member updated successfully');
      queryClient.invalidateQueries({ queryKey: ['unit-members', unitId] });
      queryClient.invalidateQueries({ queryKey: ['unit', unitId] });
      onHide();
    },
    onError: (error: Error) => {
      toast.error(`Failed to update member: ${error.message}`);
    },
  });

  const onSubmit = handleSubmit((data) => {
    if (member) {
      // Update existing member
      updateMutation.mutate({
        memberId: member.memberId,
        updates: {
          relationType: data.relationType,
          isPrimary: data.isPrimary,
          moveInDate: data.moveInDate,
        },
      });
    } else {
      // Add new member
      if (!data.userId) {
        toast.error('Please select a user');
        return;
      }

      addMutation.mutate({
        unitId,
        userId: data.userId,
        relationType: data.relationType,
        isPrimary: data.isPrimary,
        moveInDate: data.moveInDate,
      });
    }
  });

  const isSubmitting = addMutation.isPending || updateMutation.isPending;

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{member ? 'Edit' : 'Add'} Household Member</Modal.Title>
      </Modal.Header>

      <Form onSubmit={onSubmit}>
        <Modal.Body>
          {hasPrimaryMember && watch('isPrimary') && (
            <Alert variant="warning" className="mb-3">
              <strong>Note:</strong> This unit already has a primary member. Setting this member
              as primary will remove the primary flag from the current primary member.
            </Alert>
          )}

          {/* User Selection (only for new members) */}
          {!member && (
            <Form.Group className="mb-3">
              <Form.Label>
                Select User <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Search by name, email, or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-2"
              />
              <Form.Select
                {...register('userId', { required: 'User is required' })}
                isInvalid={!!errors.userId}
                disabled={isSubmitting}
              >
                <option value="">-- Select User --</option>
                {usersData?.users?.map((user) => (
                  <option key={user.userId} value={user.userId}>
                    {user.fullName} - {user.mobile || user.email}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.userId?.message}
              </Form.Control.Feedback>
              <Form.Text className="text-muted">
                Search and select an existing user to add as a household member
              </Form.Text>
            </Form.Group>
          )}

          {/* User Info (for editing) */}
          {member && member.user && (
            <Alert variant="info" className="mb-3">
              <div className="fw-semibold">{member.user.fullName}</div>
              <div className="small">
                {member.user.mobile && <div>Mobile: {member.user.mobile}</div>}
                {member.user.email && <div>Email: {member.user.email}</div>}
              </div>
            </Alert>
          )}

          {/* Relationship Type */}
          <Form.Group className="mb-3">
            <Form.Label>
              Relationship Type <span className="text-danger">*</span>
            </Form.Label>
            <Form.Select
              {...register('relationType', { required: 'Relationship type is required' })}
              isInvalid={!!errors.relationType}
              disabled={isSubmitting}
            >
              {RELATION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.relationType?.message}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Primary Member Flag */}
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              id="isPrimary"
              label="Set as Primary Member"
              {...register('isPrimary')}
              disabled={isSubmitting}
            />
            <Form.Text className="text-muted">
              The primary member is the main point of contact for this unit. Only one member can
              be primary.
            </Form.Text>
          </Form.Group>

          {/* Move In Date */}
          <Form.Group className="mb-3">
            <Form.Label>Move In Date</Form.Label>
            <Form.Control
              type="date"
              {...register('moveInDate')}
              max={new Date().toISOString().split('T')[0]}
              disabled={isSubmitting}
            />
            <Form.Text className="text-muted">
              The date when this member moved into the unit
            </Form.Text>
          </Form.Group>

          {/* Validation Info */}
          {!member && selectedUserId && (
            <Alert variant="info">
              <small>
                This user will be added as a household member with the selected relationship and
                permissions.
              </small>
            </Alert>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting || (!member && !selectedUserId)}>
            {isSubmitting ? 'Saving...' : member ? 'Update Member' : 'Add Member'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default UnitMemberForm;
