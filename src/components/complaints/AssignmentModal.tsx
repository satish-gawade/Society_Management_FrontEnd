import { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { complaintService } from '@/services';
import type { Complaint } from '../../../api-types';

interface AssignmentModalProps {
  show: boolean;
  complaint: Complaint | null;
  onHide: () => void;
}

const AssignmentModal = ({ show, complaint, onHide }: AssignmentModalProps) => {
  const queryClient = useQueryClient();
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');

  // Fetch staff members for assignment dropdown
  const { data: staffMembers, isLoading: staffLoading } = useQuery({
    queryKey: ['staff-members'],
    queryFn: () => complaintService.getStaffMembers(),
    enabled: show,
  });

  // Reset form when complaint changes
  useEffect(() => {
    if (complaint) {
      setAssignedTo(complaint.assignedTo || '');
      setNotes('');
    }
  }, [complaint]);

  // Mutation to assign complaint
  const assignMutation = useMutation({
    mutationFn: (data: { complaintId: string; assignedTo?: string; notes?: string }) =>
      complaintService.assignComplaint(data.complaintId, {
        assignedTo: data.assignedTo || undefined,
        notes: data.notes,
      }),
    onSuccess: () => {
      toast.success('Complaint assigned successfully');
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.invalidateQueries({ queryKey: ['complaint-details', complaint?.complaintId] });
      onHide();
    },
    onError: (error: Error) => {
      toast.error(`Failed to assign complaint: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!complaint) return;

    assignMutation.mutate({
      complaintId: complaint.complaintId,
      assignedTo: assignedTo || undefined,
      notes: notes.trim() || undefined,
    });
  };

  const handleUnassign = () => {
    if (!complaint) return;

    assignMutation.mutate({
      complaintId: complaint.complaintId,
      assignedTo: undefined,
      notes: 'Unassigned',
    });
  };

  if (!complaint) return null;

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Assign Complaint</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Alert variant="info" className="mb-3">
            <div className="fw-semibold">Complaint: {complaint.complaintNumber}</div>
            <div className="small">{complaint.subject}</div>
          </Alert>

          {complaint.assignedTo && (
            <Alert variant="warning" className="mb-3">
              Currently assigned to: <strong>{complaint.assignedTo}</strong>
            </Alert>
          )}

          <Form.Group className="mb-3">
            <Form.Label>Assign To Staff Member</Form.Label>
            <Form.Select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              disabled={staffLoading || assignMutation.isPending}
            >
              <option value="">-- Select Staff Member --</option>
              {staffMembers
                ?.filter((staff) => staff.isActive)
                .map((staff) => (
                  <option key={staff.userId} value={staff.userId}>
                    {staff.fullName} ({staff.roles.join(', ')})
                  </option>
                ))}
            </Form.Select>
            <Form.Text className="text-muted">
              Select a staff member to handle this complaint. Leave blank to unassign.
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Notes (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this assignment..."
              maxLength={500}
              disabled={assignMutation.isPending}
            />
            <Form.Text className="text-muted">
              {notes.length}/500 characters
            </Form.Text>
          </Form.Group>

          {complaint.urgency === 'Critical' || complaint.urgency === 'High' ? (
            <Alert variant="danger">
              <strong>High Priority:</strong> This complaint requires urgent attention!
            </Alert>
          ) : null}

          {complaint.slaBreached && (
            <Alert variant="danger">
              <strong>SLA Breached:</strong> This complaint is overdue!
            </Alert>
          )}
        </Modal.Body>

        <Modal.Footer>
          {complaint.assignedTo && (
            <Button
              variant="outline-danger"
              onClick={handleUnassign}
              disabled={assignMutation.isPending}
              className="me-auto"
            >
              Unassign
            </Button>
          )}
          <Button variant="secondary" onClick={onHide} disabled={assignMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={assignMutation.isPending || !assignedTo}
          >
            {assignMutation.isPending ? 'Assigning...' : 'Assign'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AssignmentModal;
