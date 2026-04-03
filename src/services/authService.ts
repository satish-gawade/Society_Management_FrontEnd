import apiClient from './apiClient';
import type {
  RequestOtpRequest,
  OtpResponse,
  VerifyOtpRequest,
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
  LogoutRequest,
  LogoutResponse,
  SetPasswordRequest,
  LoginHistoryEntry,
  ApiResponse,
} from '@/types/api';

export const authService = {
  requestOtp: async (data: RequestOtpRequest): Promise<OtpResponse> => {
    const response = await apiClient.post<OtpResponse>('/Auth/request-otp', data);
    return response.data;
  },

  verifyOtp: async (data: VerifyOtpRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/Auth/verify-otp', data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/Auth/login', data);
    return response.data;
  },

  refreshToken: async (data: RefreshTokenRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/Auth/refresh', data);
    return response.data;
  },

  logout: async (data: LogoutRequest): Promise<LogoutResponse> => {
    const response = await apiClient.post<LogoutResponse>('/Auth/logout', data);
    return response.data;
  },

  setPassword: async (data: SetPasswordRequest): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>('/Auth/set-password', data);
    return response.data;
  },

  getLoginHistory: async (): Promise<LoginHistoryEntry[]> => {
    const response = await apiClient.get<LoginHistoryEntry[]>('/Auth/login-history');
    return response.data;
  },
};
