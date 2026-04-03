import apiClient from './apiClient';
import type {
  User,
  UpdateProfileRequest,
  RequestMobileOtpRequest,
  VerifyMobileOtpRequest,
  UpdateMobileResponse,
  OtpResponse,
} from '../../api-types';

// ============================================
// Profile Service - User Profile Management
// ============================================

/**
 * Get current user profile
 */
export const getProfile = async (): Promise<User> => {
  const response = await apiClient.get<User>('/api/users/me');
  return response.data;
};

/**
 * Update profile information (name, email)
 */
export const updateProfile = async (data: UpdateProfileRequest): Promise<User> => {
  const response = await apiClient.put<User>('/api/users/me', data);
  return response.data;
};

/**
 * Upload profile photo
 */
export const uploadProfilePhoto = async (file: File): Promise<User> => {
  const formData = new FormData();
  formData.append('photo', file);

  const response = await apiClient.post<User>('/api/users/me/photo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Delete profile photo
 */
export const deleteProfilePhoto = async (): Promise<User> => {
  const response = await apiClient.delete<User>('/api/users/me/photo');
  return response.data;
};

/**
 * Request OTP for mobile number change
 */
export const requestMobileOtp = async (data: RequestMobileOtpRequest): Promise<OtpResponse> => {
  const response = await apiClient.post<OtpResponse>('/api/users/me/mobile/request-otp', data);
  return response.data;
};

/**
 * Verify OTP and update mobile number
 */
export const verifyAndUpdateMobile = async (
  data: VerifyMobileOtpRequest
): Promise<UpdateMobileResponse> => {
  const response = await apiClient.post<UpdateMobileResponse>(
    '/api/users/me/mobile/verify-otp',
    data
  );
  return response.data;
};
