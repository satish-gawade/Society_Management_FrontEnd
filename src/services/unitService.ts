import apiClient from './apiClient';
import type { 
  Unit, 
  UnitMember, 
  CreateUnitMemberRequest, 
  UpdateUnitMemberRequest, 
  GetUnitMembersResponse 
} from '../../api-types';

// ============================================
// Unit Service - Unit Management API
// ============================================

/**
 * Parameters for fetching units with filters, pagination, and sorting
 */
export interface GetUnitsParams {
  societyId?: number;
  buildingId?: string;
  wingId?: string;
  floor?: number;
  unitType?: string;
  occupancyStatus?: 'Vacant' | 'Occupied' | 'UnderMaintenance';
  searchTerm?: string; // Search by unit number, owner name, etc.
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
  page?: number;
  limit?: number;
  sortBy?: 'unitNumber' | 'floor' | 'occupancyStatus' | 'carpetArea' | 'builtUpArea' | 'monthlyRent';
  sortDirection?: 'asc' | 'desc';
}

/**
 * Response structure for paginated unit list
 */
export interface GetUnitsResponse {
  units: Unit[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Get paginated list of units with filters and sorting
 */
export const getUnits = async (params: GetUnitsParams): Promise<GetUnitsResponse> => {
  const response = await apiClient.get<GetUnitsResponse>('/api/units', {
    params: {
      societyId: params.societyId,
      buildingId: params.buildingId,
      wingId: params.wingId,
      floor: params.floor,
      unitType: params.unitType,
      occupancyStatus: params.occupancyStatus,
      searchTerm: params.searchTerm,
      minArea: params.minArea,
      maxArea: params.maxArea,
      bedrooms: params.bedrooms,
      page: params.page || 1,
      limit: params.limit || 10,
      sortBy: params.sortBy || 'unitNumber',
      sortDirection: params.sortDirection || 'asc',
    },
  });

  return response.data;
};

/**
 * Get a single unit by ID
 */
export const getUnitById = async (unitId: string): Promise<Unit> => {
  const response = await apiClient.get<Unit>(`/api/units/${unitId}`);
  return response.data;
};

/**
 * Create a new unit
 */
export interface CreateUnitRequest {
  societyId: string;
  buildingId?: string;
  wingId?: string;
  unitNumber: string;
  floor: number;
  unitType?: string;
  carpetArea?: number;
  builtUpArea?: number;
  occupancyStatus: 'Vacant' | 'Occupied' | 'UnderMaintenance';
  primaryOwnerId?: string;
  currentTenantId?: string;
  occupiedSince?: string;
  monthlyRent?: number;
  bedrooms?: number;
  bathrooms?: number;
}

export const createUnit = async (data: CreateUnitRequest): Promise<Unit> => {
  const response = await apiClient.post<Unit>('/api/units', data);
  return response.data;
};

/**
 * Update an existing unit
 */
export interface UpdateUnitRequest {
  unitNumber?: string;
  floor?: number;
  unitType?: string;
  carpetArea?: number;
  builtUpArea?: number;
  occupancyStatus?: 'Vacant' | 'Occupied' | 'UnderMaintenance';
  primaryOwnerId?: string;
  currentTenantId?: string;
  occupiedSince?: string;
  monthlyRent?: number;
  bedrooms?: number;
  bathrooms?: number;
  isActive?: boolean;
}

export const updateUnit = async (
  unitId: string,
  data: UpdateUnitRequest
): Promise<Unit> => {
  const response = await apiClient.put<Unit>(`/api/units/${unitId}`, data);
  return response.data;
};

/**
 * Delete a unit
 */
export const deleteUnit = async (unitId: string): Promise<void> => {
  await apiClient.delete(`/api/units/${unitId}`);
};

/**
 * Export units data
 */
export interface ExportUnitsParams {
  societyId?: number;
  buildingId?: string;
  wingId?: string;
  occupancyStatus?: string;
  format: 'csv' | 'xlsx';
}

export const exportUnits = async (params: ExportUnitsParams): Promise<Blob> => {
  const response = await apiClient.get('/api/units/export', {
    params,
    responseType: 'blob',
  });

  return response.data;
};

/**
 * Import units from file
 */
export interface ImportUnitsResponse {
  success: number;
  failed: number;
  total: number;
  errors?: Array<{
    row: number;
    field?: string;
    message: string;
  }>;
}

export const importUnits = async (
  file: File,
  societyId: number,
  buildingId?: string
): Promise<ImportUnitsResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('societyId', societyId.toString());
  
  if (buildingId) {
    formData.append('buildingId', buildingId);
  }

  const response = await apiClient.post<ImportUnitsResponse>(
    '/api/units/import',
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
 * Download units import template
 */
export const downloadUnitsTemplate = async (): Promise<Blob> => {
  const response = await apiClient.get('/api/units/import-template', {
    responseType: 'blob',
  });

  return response.data;
};

// ============================================
// UNIT MEMBERS ENDPOINTS
// ============================================

/**
 * Get all members for a unit
 */
export const getUnitMembers = async (unitId: string): Promise<GetUnitMembersResponse> => {
  const response = await apiClient.get<GetUnitMembersResponse>(`/api/units/${unitId}/members`);
  return response.data;
};

/**
 * Get a single unit member by ID
 */
export const getUnitMemberById = async (
  unitId: string,
  memberId: string
): Promise<UnitMember> => {
  const response = await apiClient.get<UnitMember>(`/api/units/${unitId}/members/${memberId}`);
  return response.data;
};

/**
 * Add a new member to a unit
 */
export const addUnitMember = async (data: CreateUnitMemberRequest): Promise<UnitMember> => {
  const response = await apiClient.post<UnitMember>(
    `/api/units/${data.unitId}/members`,
    data
  );
  return response.data;
};

/**
 * Update a unit member
 */
export const updateUnitMember = async (
  unitId: string,
  memberId: string,
  data: UpdateUnitMemberRequest
): Promise<UnitMember> => {
  const response = await apiClient.put<UnitMember>(
    `/api/units/${unitId}/members/${memberId}`,
    data
  );
  return response.data;
};

/**
 * Remove a member from a unit
 */
export const removeUnitMember = async (unitId: string, memberId: string): Promise<void> => {
  await apiClient.delete(`/api/units/${unitId}/members/${memberId}`);
};

/**
 * Set a member as primary for a unit
 */
export const setPrimaryMember = async (unitId: string, memberId: string): Promise<UnitMember> => {
  const response = await apiClient.post<UnitMember>(
    `/api/units/${unitId}/members/${memberId}/set-primary`
  );
  return response.data;
};

// Export all as a single object
export const unitService = {
  getUnits,
  getUnitById,
  createUnit,
  updateUnit,
  deleteUnit,
  exportUnits,
  importUnits,
  downloadUnitsTemplate,
  getUnitMembers,
  getUnitMemberById,
  addUnitMember,
  updateUnitMember,
  removeUnitMember,
  setPrimaryMember,
};
