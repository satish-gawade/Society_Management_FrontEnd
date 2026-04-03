import apiClient from './apiClient';
import type {
  Visitor,
  VisitorPreApproval,
  QRValidationRequest,
  QRValidationResponse,
  VisitorEntryRequest,
  VisitorExitRequest,
  CreatePreApprovalRequest,
} from '../../api-types';

// ============================================
// Visitor Service - Security Gate Management
// ============================================

/**
 * Validate QR code for visitor entry
 */
export const validateQRCode = async (request: QRValidationRequest): Promise<QRValidationResponse> => {
  const response = await apiClient.post<QRValidationResponse>(
    '/api/visitors/validate-qr',
    request
  );
  return response.data;
};

/**
 * Register walk-in visitor (manual entry by security)
 */
export const registerVisitor = async (request: VisitorEntryRequest): Promise<Visitor> => {
  const response = await apiClient.post<Visitor>('/api/visitors/register', request);
  return response.data;
};

/**
 * Get all visitors for today
 */
export interface GetVisitorsParams {
  date?: string;
  status?: string;
  unitId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface GetVisitorsResponse {
  visitors: Visitor[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
  summary: {
    totalCheckedIn: number;
    totalCheckedOut: number;
    currentlyInside: number;
  };
}

export const getVisitors = async (params: GetVisitorsParams): Promise<GetVisitorsResponse> => {
  const response = await apiClient.get<GetVisitorsResponse>('/api/visitors', { params });
  return response.data;
};

/**
 * Get visitor by ID
 */
export const getVisitorById = async (visitorId: string): Promise<Visitor> => {
  const response = await apiClient.get<Visitor>(`/api/visitors/${visitorId}`);
  return response.data;
};

/**
 * Check-in visitor (mark entry)
 */
export const checkInVisitor = async (visitorId: string): Promise<Visitor> => {
  const response = await apiClient.post<Visitor>(`/api/visitors/${visitorId}/checkin`);
  return response.data;
};

/**
 * Check-out visitor (mark exit)
 */
export const checkOutVisitor = async (request: VisitorExitRequest): Promise<Visitor> => {
  const response = await apiClient.post<Visitor>(
    `/api/visitors/${request.visitorId}/checkout`,
    request
  );
  return response.data;
};

/**
 * Upload visitor photo
 */
export const uploadVisitorPhoto = async (
  visitorId: string,
  photo: File
): Promise<{ photoUrl: string }> => {
  const formData = new FormData();
  formData.append('photo', photo);

  const response = await apiClient.post<{ photoUrl: string }>(
    `/api/visitors/${visitorId}/photo`,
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
 * Get pre-approvals
 */
export interface GetPreApprovalsParams {
  status?: string;
  date?: string;
  unitId?: string;
  page?: number;
  limit?: number;
}

export const getPreApprovals = async (
  params: GetPreApprovalsParams
): Promise<VisitorPreApproval[]> => {
  const response = await apiClient.get<VisitorPreApproval[]>('/api/visitors/pre-approvals', {
    params,
  });
  return response.data;
};

/**
 * Create pre-approval for visitor
 */
export const createPreApproval = async (
  request: CreatePreApprovalRequest
): Promise<VisitorPreApproval> => {
  const response = await apiClient.post<VisitorPreApproval>(
    '/api/visitors/pre-approvals',
    request
  );
  return response.data;
};

/**
 * Get single pre-approval by ID
 */
export const getPreApprovalById = async (
  preApprovalId: string
): Promise<VisitorPreApproval> => {
  const response = await apiClient.get<VisitorPreApproval>(
    `/api/visitors/pre-approvals/${preApprovalId}`
  );
  return response.data;
};

/**
 * Cancel pre-approval
 */
export const cancelPreApproval = async (preApprovalId: string): Promise<void> => {
  await apiClient.delete(`/api/visitors/pre-approvals/${preApprovalId}`);
};

/**
 * Search visitors by phone or name
 */
export const searchVisitors = async (query: string): Promise<Visitor[]> => {
  const response = await apiClient.get<Visitor[]>('/api/visitors/search', {
    params: { q: query },
  });
  return response.data;
};

/**
 * Get visitor history for a unit
 */
export const getVisitorHistory = async (
  unitId: string,
  params?: { startDate?: string; endDate?: string; limit?: number }
): Promise<Visitor[]> => {
  const response = await apiClient.get<Visitor[]>(`/api/visitors/history/${unitId}`, { params });
  return response.data;
};

/**
 * Deny visitor entry
 */
export interface DenyVisitorRequest {
  visitorId: string;
  reason: string;
}

export const denyVisitor = async (request: DenyVisitorRequest): Promise<Visitor> => {
  const response = await apiClient.post<Visitor>(
    `/api/visitors/${request.visitorId}/deny`,
    { reason: request.reason }
  );
  return response.data;
};

// Export all as a single object
export const visitorService = {
  validateQRCode,
  registerVisitor,
  getVisitors,
  getVisitorById,
  checkInVisitor,
  checkOutVisitor,
  uploadVisitorPhoto,
  getPreApprovals,
  createPreApproval,
  getPreApprovalById,
  cancelPreApproval,
  searchVisitors,
  getVisitorHistory,
  denyVisitor,
};
