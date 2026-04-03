import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { authService } from '@/services/authService';
import type { SetPasswordRequest } from '@/types/api';
import { handleApiError } from '@/utils/errorHandler';

export function useLoginHistory() {
  return useQuery({
    queryKey: ['loginHistory'],
    queryFn: authService.getLoginHistory,
  });
}

export function useSetPassword() {
  return useMutation({
    mutationFn: (data: SetPasswordRequest) => authService.setPassword(data),
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || 'Password set successfully');
      } else {
        toast.error(data.message || 'Failed to set password');
      }
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}
