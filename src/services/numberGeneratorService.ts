import apiClient from './apiClient';
import type {
  NumberGeneratorConfig,
  GeneratedNumber,
  NumberGeneratorAuditLog,
} from '../../api-types';

// ============================================
// Number Generator Service - Bill/Receipt ID Generation
// ============================================

/**
 * Get all number generator configurations
 */
export const getNumberConfigs = async (
  societyId?: string,
  entityType?: string
): Promise<NumberGeneratorConfig[]> => {
  const response = await apiClient.get<NumberGeneratorConfig[]>(
    '/api/number-generator/configs',
    { params: { societyId, entityType } }
  );
  return response.data;
};

/**
 * Get a specific config
 */
export const getNumberConfig = async (
  configId: string
): Promise<NumberGeneratorConfig> => {
  const response = await apiClient.get<NumberGeneratorConfig>(
    `/api/number-generator/configs/${configId}`
  );
  return response.data;
};

/**
 * Create number generator configuration
 */
export interface CreateNumberConfigRequest {
  societyId?: string;
  entityType: string;
  prefix: string;
  includeYear?: boolean;
  includeMonth?: boolean;
  includeDate?: boolean;
  separator?: string;
  sequenceLength?: number;
  sequenceStart?: number;
  resetFrequency?: string;
  enableAudit?: boolean;
}

export const createNumberConfig = async (
  data: CreateNumberConfigRequest
): Promise<NumberGeneratorConfig> => {
  const response = await apiClient.post<NumberGeneratorConfig>(
    '/api/number-generator/configs',
    data
  );
  return response.data;
};

/**
 * Update number generator configuration
 */
export const updateNumberConfig = async (
  configId: string,
  data: Partial<CreateNumberConfigRequest>
): Promise<NumberGeneratorConfig> => {
  const response = await apiClient.put<NumberGeneratorConfig>(
    `/api/number-generator/configs/${configId}`,
    data
  );
  return response.data;
};

/**
 * Delete a configuration
 */
export const deleteNumberConfig = async (configId: string): Promise<void> => {
  await apiClient.delete(`/api/number-generator/configs/${configId}`);
};

/**
 * Preview number format
 */
export interface PreviewNumberRequest {
  prefix: string;
  includeYear?: boolean;
  includeMonth?: boolean;
  includeDate?: boolean;
  separator?: string;
  sequenceLength?: number;
}

export interface PreviewNumberResponse {
  format: string;
  sample: string;
}

export const previewNumberFormat = async (
  data: PreviewNumberRequest
): Promise<PreviewNumberResponse> => {
  const response = await apiClient.post<PreviewNumberResponse>(
    '/api/number-generator/preview',
    data
  );
  return response.data;
};

/**
 * Manually reset sequence
 */
export const resetSequence = async (configId: string): Promise<NumberGeneratorConfig> => {
  const response = await apiClient.post<NumberGeneratorConfig>(
    `/api/number-generator/configs/${configId}/reset`
  );
  return response.data;
};

/**
 * Get generated numbers history
 */
export interface GetGeneratedNumbersParams {
  configId?: string;
  entityType?: string;
  period?: string;
  page?: number;
  limit?: number;
}

export interface GetGeneratedNumbersResponse {
  numbers: GeneratedNumber[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
  summary: {
    totalGenerated: number;
    currentPeriod: string;
    currentSequence: number;
    nextNumber: string;
  };
}

export const getGeneratedNumbers = async (
  params: GetGeneratedNumbersParams
): Promise<GetGeneratedNumbersResponse> => {
  const response = await apiClient.get<GetGeneratedNumbersResponse>(
    '/api/number-generator/generated',
    { params }
  );
  return response.data;
};

/**
 * Get audit logs
 */
export interface GetAuditLogsParams {
  configId?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface GetAuditLogsResponse {
  logs: NumberGeneratorAuditLog[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export const getAuditLogs = async (
  params: GetAuditLogsParams
): Promise<GetAuditLogsResponse> => {
  const response = await apiClient.get<GetAuditLogsResponse>(
    '/api/number-generator/audit-logs',
    { params }
  );
  return response.data;
};

/**
 * Validate number uniqueness
 */
export interface ValidateNumberRequest {
  entityType: string;
  number: string;
}

export interface ValidateNumberResponse {
  isValid: boolean;
  exists: boolean;
  message: string;
}

export const validateNumber = async (
  data: ValidateNumberRequest
): Promise<ValidateNumberResponse> => {
  const response = await apiClient.post<ValidateNumberResponse>(
    '/api/number-generator/validate',
    data
  );
  return response.data;
};

// Export all as a single object
export const numberGeneratorService = {
  getNumberConfigs,
  getNumberConfig,
  createNumberConfig,
  updateNumberConfig,
  deleteNumberConfig,
  previewNumberFormat,
  resetSequence,
  getGeneratedNumbers,
  getAuditLogs,
  validateNumber,
};
