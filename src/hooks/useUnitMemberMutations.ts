import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { societyService } from '@/services';
import type { AssignUnitMemberRequest } from '@/services/societyService';

/**
 * Hook for assigning a member to a unit (including primary owner)
 */
export function useAssignUnitMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AssignUnitMemberRequest) => societyService.assignUnitMember(data),
    onSuccess: (data) => {
      // Invalidate queries to refresh the lists
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['unit-members'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      
      const memberType = data.isPrimary ? 'Primary Owner' : data.relationType;
      toast.success(`${memberType} assigned successfully!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to assign member. Please try again.');
    },
  });
}

/**
 * Hook for removing a unit member
 */
export function useRemoveUnitMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberId: string) => societyService.removeUnitMember(memberId),
    onSuccess: () => {
      // Invalidate queries to refresh the lists
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['unit-members'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      
      toast.success('Member removed successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to remove member. Please try again.');
    },
  });
}

/**
 * Hook for updating a unit member
 */
export function useUpdateUnitMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memberId, data }: { memberId: string; data: Partial<AssignUnitMemberRequest> }) =>
      societyService.updateUnitMember(memberId, data),
    onSuccess: () => {
      // Invalidate queries to refresh the lists
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['unit-members'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      
      toast.success('Member updated successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update member. Please try again.');
    },
  });
}
