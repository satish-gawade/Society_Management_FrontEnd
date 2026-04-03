import apiClient from './apiClient';
import type { User } from '../../api-types';

// ============================================
// User Service - User Management API
// ============================================

/**
 * Import users from CSV/Excel file
 * @param file - The CSV/Excel file containing user data
 * @param societyId - Optional society ID to associate users with
 * @returns Import results with success and error counts
 */
export interface ImportUsersResponse {
  success: number;
  failed: number;
  total: number;
  errors?: Array<{
    row: number;
    field?: string;
    message: string;
    data?: any;
  }>;
  importedUsers?: User[];
}

export const importUsers = async (
  file: File,
  societyId?: number
): Promise<ImportUsersResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  
  if (societyId) {
    formData.append('societyId', societyId.toString());
  }

  const response = await apiClient.post<ImportUsersResponse>(
    '/api/users/import',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

/**
 * Download user import template (CSV)
 * @returns Blob containing the CSV template file
 */
export const downloadImportTemplate = async (): Promise<Blob> => {
  const response = await apiClient.get('/api/users/import-template', {
    responseType: 'blob',
  });

  return response.data;
};

/**
 * Get all users with optional filters
 */
export interface GetUsersParams {
  societyId?: number;
  role?: string;
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface GetUsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const getUsers = async (params: GetUsersParams = {}): Promise<GetUsersResponse> => {
  const response = await apiClient.get<GetUsersResponse>('/api/users', { params });
  return response.data;
};

/**
 * Create a new user
 */
export interface CreateUserRequest {
  username: string;
  email?: string;
  mobile: string;
  fullName: string;
  role: string;
  societyId?: number;
  unitId?: number;
  isActive?: boolean;
}

export const createUser = async (data: CreateUserRequest): Promise<User> => {
  const response = await apiClient.post<User>('/api/users', data);
  return response.data;
};

/**
 * Update an existing user
 */
export const updateUser = async (
  userId: number,
  data: Partial<CreateUserRequest>
): Promise<User> => {
  const response = await apiClient.put<User>(`/api/users/${userId}`, data);
  return response.data;
};

/**
 * Delete a user
 */
export const deleteUser = async (userId: number): Promise<void> => {
  await apiClient.delete(`/api/users/${userId}`);
};

/**
 * Toggle user active status
 */
export const toggleUserStatus = async (userId: number): Promise<User> => {
  const response = await apiClient.patch<User>(`/api/users/${userId}/toggle-status`);
  return response.data;
};

// ============================================
// BULK IMPORT/EXPORT WITH UNIT MAPPING (T0032)
// ============================================

/**
 * Validation result for import file
 */
export interface ValidationResult {
  isValid: boolean;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: Array<{
    row: number;
    field?: string;
    message: string;
    data?: Record<string, any>;
  }>;
  warnings?: Array<{
    row: number;
    message: string;
  }>;
}

/**
 * Validate import file before actual import
 * @param file - CSV/Excel file with user and unit mapping data
 * @param societyId - Society ID for validation context
 * @returns Validation results with errors
 */
export const validateImportFile = async (
  file: File,
  societyId?: number
): Promise<ValidationResult> => {
  const formData = new FormData();
  formData.append('file', file);
  
  if (societyId) {
    formData.append('societyId', societyId.toString());
  }

  const response = await apiClient.post<ValidationResult>(
    '/api/users/import/validate',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

/**
 * Import users with unit mappings
 */
export interface ImportUsersWithUnitsRequest {
  file: File;
  societyId?: number;
  skipInvalidRows?: boolean;
  updateExisting?: boolean;
}

export interface ImportUsersWithUnitsResponse {
  success: number;
  failed: number;
  skipped: number;
  total: number;
  errors?: Array<{
    row: number;
    field?: string;
    message: string;
    data?: Record<string, any>;
  }>;
  importedUsers?: Array<{
    user: User;
    unitNumber?: string;
    unitId?: number;
  }>;
  jobId?: string; // For async processing
}

export const importUsersWithUnits = async (
  request: ImportUsersWithUnitsRequest
): Promise<ImportUsersWithUnitsResponse> => {
  const formData = new FormData();
  formData.append('file', request.file);
  
  if (request.societyId) {
    formData.append('societyId', request.societyId.toString());
  }
  if (request.skipInvalidRows !== undefined) {
    formData.append('skipInvalidRows', request.skipInvalidRows.toString());
  }
  if (request.updateExisting !== undefined) {
    formData.append('updateExisting', request.updateExisting.toString());
  }

  const response = await apiClient.post<ImportUsersWithUnitsResponse>(
    '/api/users/import-with-units',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

/**
 * Retry failed rows from previous import
 */
export interface RetryFailedRowsRequest {
  failedRows: Array<{
    row: number;
    data: Record<string, any>;
  }>;
  societyId?: number;
}

export const retryFailedRows = async (
  request: RetryFailedRowsRequest
): Promise<ImportUsersWithUnitsResponse> => {
  const response = await apiClient.post<ImportUsersWithUnitsResponse>(
    '/api/users/import/retry',
    request
  );

  return response.data;
};

/**
 * Download error report as CSV
 */
export const downloadErrorReport = async (
  errors: Array<{
    row: number;
    field?: string;
    message: string;
    data?: Record<string, any>;
  }>
): Promise<Blob> => {
  const response = await apiClient.post(
    '/api/users/import/error-report',
    { errors },
    {
      responseType: 'blob',
    }
  );

  return response.data;
};

/**
 * Export users with unit mappings to CSV
 */
export interface ExportUsersParams {
  societyId?: number;
  buildingId?: number;
  includeInactive?: boolean;
  format?: 'csv' | 'xlsx';
}

export const exportUsersWithUnits = async (
  params: ExportUsersParams = {}
): Promise<Blob> => {
  const response = await apiClient.get('/api/users/export-with-units', {
    params,
    responseType: 'blob',
  });

  return response.data;
};

/**
 * Download import template with unit mapping columns
 */
export const downloadUnitImportTemplate = async (): Promise<Blob> => {
  const response = await apiClient.get('/api/users/import-with-units-template', {
    responseType: 'blob',
  });

  return response.data;
};
