import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { societyService } from '@/services';
import type { CreateUnitRequest } from '@/services/societyService';

/**
 * Hook for creating a new unit
 */
export function useCreateUnit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUnitRequest) => societyService.createUnit(data),
    onSuccess: (data) => {
      // Invalidate queries to refresh the lists
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      
      toast.success(`Unit ${data.unitNumber} created successfully!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create unit. Please try again.');
    },
  });
}

/**
 * Hook for updating an existing unit
 */
export function useUpdateUnit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ unitId, data }: { unitId: string; data: Partial<CreateUnitRequest> }) =>
      societyService.updateUnit(unitId, data),
    onSuccess: (data) => {
      // Invalidate queries to refresh the lists
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      
      toast.success(`Unit ${data.unitNumber} updated successfully!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update unit. Please try again.');
    },
  });
}
