import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { AxiosError } from 'axios';
import { authService } from '@/services/authService';
import { useAuth } from '@/hooks/useAuth';
import type {
  RequestOtpRequest,
  VerifyOtpRequest,
  LoginRequest,
  OtpResponse,
  AuthResponse,
} from '@/types/api';
import { handleApiError } from '@/utils/errorHandler';

export function useRequestOtp() {
  return useMutation<OtpResponse, Error, RequestOtpRequest>({
    mutationFn: authService.requestOtp,
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || 'OTP sent successfully');
      } else {
        toast.warning(data.message || 'Failed to send OTP');
      }
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}

// Custom hook that returns lockout info on error
export function useVerifyOtp(onLockoutInfo?: (info: { 
  remainingAttempts?: number; 
  isLockedOut: boolean; 
  lockoutUntil?: string;
}) => void) {
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  return useMutation<AuthResponse, AxiosError<AuthResponse>, VerifyOtpRequest>({
    mutationFn: authService.verifyOtp,
    onSuccess: (data) => {
      if (data.success && data.token && data.refreshToken && data.user) {
        setAuth(data.token, data.refreshToken, data.user);
        toast.success(data.message || 'Login successful');
        navigate('/dashboard');
      } else {
        // This shouldn't happen in normal flow, but handle it
        toast.error(data.message || 'Verification failed');
      }
    },
    onError: (error) => {
      // Extract lockout info from error response
      const responseData = error.response?.data;
      
      if (responseData) {
        // Provide lockout info to parent component
        if (onLockoutInfo) {
          onLockoutInfo({
            remainingAttempts: responseData.remainingAttempts,
            isLockedOut: responseData.isLockedOut,
            lockoutUntil: responseData.lockoutUntil,
          });
        }

        // Show specific error messages
        if (responseData.isLockedOut) {
          const lockoutTime = responseData.lockoutUntil 
            ? new Date(responseData.lockoutUntil).toLocaleTimeString()
            : 'some time';
          toast.error(`Account locked until ${lockoutTime}. Too many failed attempts.`);
        } else if (responseData.remainingAttempts !== undefined) {
          const attemptsText = responseData.remainingAttempts === 1 
            ? '1 attempt' 
            : `${responseData.remainingAttempts} attempts`;
          toast.warning(
            responseData.message || 
            `Invalid OTP. ${attemptsText} remaining.`
          );
        } else {
          toast.error(responseData.message || 'Invalid OTP. Please try again.');
        }
      } else {
        // Fallback to generic error handler
        handleApiError(error);
      }
    },
  });
}

export function useAdminLogin() {
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  return useMutation<AuthResponse, Error, LoginRequest>({
    mutationFn: authService.login,
    onSuccess: (data) => {
      if (data.success && data.token && data.refreshToken && data.user) {
        setAuth(data.token, data.refreshToken, data.user);
        toast.success(data.message || 'Login successful');
        navigate('/dashboard');
      } else {
        toast.error(data.message || 'Login failed');
      }
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}

export function useLogout() {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => {
      const refreshToken = localStorage.getItem('refreshToken');
      return authService.logout({
        refreshToken: refreshToken ?? undefined,
        logoutFromAllDevices: false,
      });
    },
    onSuccess: () => {
      clearAuth();
      toast.success('Logged out successfully');
      navigate('/login');
    },
    onError: () => {
      // Even if logout API fails, clear local state
      clearAuth();
      navigate('/login');
    },
  });
}
