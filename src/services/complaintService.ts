import apiClient from './apiClient';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintAttachment,
  ComplaintComment,
  CreateComplaintRequest,
} from '../../api-types';

// ============================================
// Complaint Service - Helpdesk Management
// ============================================

/**
 * Get all complaints for the current user (resident view)
 */
export interface GetComplaintsParams {
  status?: string;
  categoryId?: string;
  urgency?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface GetComplaintsResponse {
  complaints: Complaint[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
  summary: {
    totalOpen: number;
    totalInProgress: number;
    totalResolved: number;
    totalClosed: number;
    averageResolutionTime?: number;
  };
}

export const getComplaints = async (params: GetComplaintsParams): Promise<GetComplaintsResponse> => {
  const response = await apiClient.get<GetComplaintsResponse>('/api/complaints', { params });
  return response.data;
};

/**
 * Get a single complaint by ID
 */
export const getComplaintById = async (complaintId: string): Promise<Complaint> => {
  const response = await apiClient.get<Complaint>(`/api/complaints/${complaintId}`);
  return response.data;
};

/**
 * Create a new complaint
 */
export const createComplaint = async (data: CreateComplaintRequest): Promise<Complaint> => {
  const response = await apiClient.post<Complaint>('/api/complaints', data);
  return response.data;
};

/**
 * Update complaint
 */
export const updateComplaint = async (
  complaintId: string,
  data: Partial<CreateComplaintRequest>
): Promise<Complaint> => {
  const response = await apiClient.put<Complaint>(`/api/complaints/${complaintId}`, data);
  return response.data;
};

/**
 * Upload attachment to complaint
 */
export const uploadAttachment = async (
  complaintId: string,
  file: File,
  description?: string
): Promise<ComplaintAttachment> => {
  const formData = new FormData();
  formData.append('file', file);
  if (description) {
    formData.append('description', description);
  }

  const response = await apiClient.post<ComplaintAttachment>(
    `/api/complaints/${complaintId}/attachments`,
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
 * Delete attachment
 */
export const deleteAttachment = async (
  complaintId: string,
  attachmentId: string
): Promise<void> => {
  await apiClient.delete(`/api/complaints/${complaintId}/attachments/${attachmentId}`);
};

/**
 * Add comment to complaint
 */
export interface AddCommentRequest {
  comment: string;
  isInternal?: boolean;
}

export const addComment = async (
  complaintId: string,
  data: AddCommentRequest
): Promise<ComplaintComment> => {
  const response = await apiClient.post<ComplaintComment>(
    `/api/complaints/${complaintId}/comments`,
    data
  );
  return response.data;
};

/**
 * Rate complaint (on closure)
 */
export interface RateComplaintRequest {
  rating: number;
  feedback?: string;
}

export const rateComplaint = async (
  complaintId: string,
  data: RateComplaintRequest
): Promise<Complaint> => {
  const response = await apiClient.post<Complaint>(
    `/api/complaints/${complaintId}/rate`,
    data
  );
  return response.data;
};

/**
 * Get complaint categories
 */
export const getCategories = async (): Promise<ComplaintCategory[]> => {
  const response = await apiClient.get<ComplaintCategory[]>('/api/complaints/categories');
  return response.data;
};

/**
 * Get complaint statistics
 */
export interface ComplaintStatistics {
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  averageResolutionTime: number;
  slaBreachedCount: number;
  byCategory: {
    categoryName: string;
    count: number;
  }[];
  byUrgency: {
    urgency: string;
    count: number;
  }[];
}

export const getStatistics = async (): Promise<ComplaintStatistics> => {
  const response = await apiClient.get<ComplaintStatistics>('/api/complaints/statistics');
  return response.data;
};

/**
 * Cancel complaint
 */
export const cancelComplaint = async (
  complaintId: string,
  reason: string
): Promise<Complaint> => {
  const response = await apiClient.post<Complaint>(
    `/api/complaints/${complaintId}/cancel`,
    { reason }
  );
  return response.data;
};

/**
 * Reopen complaint
 */
export const reopenComplaint = async (
  complaintId: string,
  reason: string
): Promise<Complaint> => {
  const response = await apiClient.post<Complaint>(
    `/api/complaints/${complaintId}/reopen`,
    { reason }
  );
  return response.data;
};

/**
 * Assign complaint to user or vendor
 */
export interface AssignComplaintRequest {
  assignedTo?: string;
  assignedVendorId?: string;
  notes?: string;
}

export const assignComplaint = async (
  complaintId: string,
  data: AssignComplaintRequest
): Promise<Complaint> => {
  const response = await apiClient.post<Complaint>(
    `/api/complaints/${complaintId}/assign`,
    data
  );
  return response.data;
};

/**
 * Update complaint status
 */
export const updateComplaintStatus = async (
  complaintId: string,
  status: string,
  notes?: string
): Promise<Complaint> => {
  const response = await apiClient.post<Complaint>(
    `/api/complaints/${complaintId}/status`,
    { status, notes }
  );
  return response.data;
};

/**
 * Get all staff members (for assignment)
 */
export interface StaffMember {
  userId: string;
  fullName: string;
  email: string;
  roles: string[];
  isActive: boolean;
}

export const getStaffMembers = async (): Promise<StaffMember[]> => {
  const response = await apiClient.get<StaffMember[]>('/api/users/staff');
  return response.data;
};

// Export all as a single object
export const complaintService = {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaint,
  uploadAttachment,
  deleteAttachment,
  addComment,
  rateComplaint,
  getCategories,
  getStatistics,
  cancelComplaint,
  reopenComplaint,
  assignComplaint,
  updateComplaintStatus,
  getStaffMembers,
};
