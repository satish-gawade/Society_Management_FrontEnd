import apiClient from './apiClient';
import type {
  Society,
  CreateSocietyRequest,
  Building,
  Wing,
  Unit,
  UnitMember,
} from '../../api-types';

// ============================================
// SOCIETY ENDPOINTS
// ============================================

export interface GetSocietyParams {
  societyId: string;
}

export interface SocietyResponse {
  success: boolean;
  data: Society;
  message?: string;
}

export const getSociety = async (params: GetSocietyParams): Promise<Society> => {
  const response = await apiClient.get<SocietyResponse>(`/api/society/${params.societyId}`);
  return response.data.data;
};

export const createSociety = async (data: CreateSocietyRequest): Promise<Society> => {
  const response = await apiClient.post<SocietyResponse>('/api/society', data);
  return response.data.data;
};

export const updateSociety = async (societyId: string, data: Partial<CreateSocietyRequest>): Promise<Society> => {
  const response = await apiClient.put<SocietyResponse>(`/api/society/${societyId}`, data);
  return response.data.data;
};

export const deleteSociety = async (societyId: string): Promise<void> => {
  await apiClient.delete(`/api/society/${societyId}`);
};

// ============================================
// BUILDING ENDPOINTS
// ============================================

export interface GetBuildingsParams {
  societyId?: string;
  unitNumber?: string;
  wingId?: string;
  buildingType?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface BuildingsListResponse {
  success: boolean;
  data: {
    buildings: Building[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
}

export interface BuildingResponse {
  success: boolean;
  data: Building;
  message?: string;
}

export const getBuildings = async (params: GetBuildingsParams = {}): Promise<BuildingsListResponse['data']> => {
  const response = await apiClient.get<BuildingsListResponse>('/api/society/buildings', { params });
  return response.data.data;
};

export const getBuilding = async (buildingId: string): Promise<Building> => {
  const response = await apiClient.get<BuildingResponse>(`/api/society/buildings/${buildingId}`);
  return response.data.data;
};

export interface CreateBuildingRequest {
  societyId: string;
  name: string;
  buildingNumber?: string;
  description?: string;
  totalFloors: number;
  totalWings: number;
  buildingType?: string;
}

export const createBuilding = async (data: CreateBuildingRequest): Promise<Building> => {
  const response = await apiClient.post<BuildingResponse>('/api/society/buildings', data);
  return response.data.data;
};

export const updateBuilding = async (buildingId: string, data: Partial<CreateBuildingRequest>): Promise<Building> => {
  const response = await apiClient.put<BuildingResponse>(`/api/society/buildings/${buildingId}`, data);
  return response.data.data;
};

export const deleteBuilding = async (buildingId: string): Promise<void> => {
  await apiClient.delete(`/api/society/buildings/${buildingId}`);
};

// ============================================
// WING ENDPOINTS
// ============================================

export interface GetWingsParams {
  buildingId?: string;
  isActive?: boolean;
}

export interface WingsListResponse {
  success: boolean;
  data: {
    wings: Wing[];
    total: number;
  };
  message?: string;
}

export const getWings = async (params: GetWingsParams = {}): Promise<Wing[]> => {
  const response = await apiClient.get<WingsListResponse>('/api/society/wings', { params });
  return response.data.data.wings;
};

export interface CreateWingRequest {
  buildingId: string;
  name: string;
  wingCode?: string;
  totalFloors: number;
}

export const createWing = async (data: CreateWingRequest): Promise<Wing> => {
  const response = await apiClient.post<{ success: boolean; data: Wing }>('/api/society/wings', data);
  return response.data.data;
};

// ============================================
// UNIT ENDPOINTS
// ============================================

export interface GetUnitsParams {
  societyId?: string;
  buildingId?: string;
  wingId?: string;
  unitNumber?: string;
  floor?: number;
  unitType?: string;
  occupancyStatus?: 'Vacant' | 'Occupied' | 'UnderMaintenance';
  page?: number;
  limit?: number;
}

export interface UnitsListResponse {
  success: boolean;
  data: {
    units: Unit[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
}

export const getUnits = async (params: GetUnitsParams = {}): Promise<UnitsListResponse['data']> => {
  const response = await apiClient.get<UnitsListResponse>('/api/society/units', { params });
  return response.data.data;
};

export interface CreateUnitRequest {
  societyId: string;
  buildingId?: string;
  wingId?: string;
  unitNumber: string;
  floor: number;
  unitType?: string;
  carpetArea?: number;
  builtUpArea?: number;
  bedrooms?: number;
  bathrooms?: number;
}

export const createUnit = async (data: CreateUnitRequest): Promise<Unit> => {
  const response = await apiClient.post<{ success: boolean; data: Unit }>('/api/society/units', data);
  return response.data.data;
};

export const updateUnit = async (unitId: string, data: Partial<CreateUnitRequest>): Promise<Unit> => {
  const response = await apiClient.put<{ success: boolean; data: Unit }>(`/api/society/units/${unitId}`, data);
  return response.data.data;
};

// ============================================
// UNIT MEMBER ENDPOINTS
// ============================================

export interface AssignUnitMemberRequest {
  unitId: string;
  userId: string;
  relationType: 'Owner' | 'Tenant' | 'Family' | 'Other';
  isPrimary: boolean;
  moveInDate?: string;
}

export interface UnitMemberResponse {
  success: boolean;
  data: UnitMember;
  message?: string;
}

export const assignUnitMember = async (data: AssignUnitMemberRequest): Promise<UnitMember> => {
  const response = await apiClient.post<UnitMemberResponse>('/api/society/unit-members', data);
  return response.data.data;
};

export interface GetUnitMembersParams {
  unitId?: string;
  userId?: string;
  isActive?: boolean;
}

export interface UnitMembersListResponse {
  success: boolean;
  data: {
    members: UnitMember[];
    total: number;
  };
  message?: string;
}

export const getUnitMembers = async (params: GetUnitMembersParams = {}): Promise<UnitMember[]> => {
  const response = await apiClient.get<UnitMembersListResponse>('/api/society/unit-members', { params });
  return response.data.data.members;
};

export const removeUnitMember = async (memberId: string): Promise<void> => {
  await apiClient.delete(`/api/society/unit-members/${memberId}`);
};

export const updateUnitMember = async (
  memberId: string,
  data: Partial<AssignUnitMemberRequest>
): Promise<UnitMember> => {
  const response = await apiClient.put<UnitMemberResponse>(`/api/society/unit-members/${memberId}`, data);
  return response.data.data;
};

