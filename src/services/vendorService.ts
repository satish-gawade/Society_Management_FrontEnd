import apiClient from './apiClient';
import type {
  Vendor,
  VendorContract,
  WorkOrder,
  VendorRating,
  VendorPerformanceMetrics,
  GetVendorsParams,
  GetVendorsResponse,
  GetVendorContractsParams,
  GetVendorContractsResponse,
  GetWorkOrdersParams,
  GetWorkOrdersResponse,
  GetVendorRatingsParams,
  GetVendorRatingsResponse,
  CreateVendorRequest,
  UpdateVendorRequest,
} from '../../api-types';

// ============================================
// Vendor Service - Vendor Management API
// ============================================

/**
 * Get all vendors with filters and pagination
 */
export const getVendors = async (params: GetVendorsParams = {}): Promise<GetVendorsResponse> => {
  const response = await apiClient.get<GetVendorsResponse>('/api/vendors', { params });
  return response.data;
};

/**
 * Get a single vendor by ID
 */
export const getVendorById = async (vendorId: string): Promise<Vendor> => {
  const response = await apiClient.get<Vendor>(`/api/vendors/${vendorId}`);
  return response.data;
};

/**
 * Create a new vendor
 */
export const createVendor = async (data: CreateVendorRequest): Promise<Vendor> => {
  const response = await apiClient.post<Vendor>('/api/vendors', data);
  return response.data;
};

/**
 * Update a vendor
 */
export const updateVendor = async (vendorId: string, data: UpdateVendorRequest): Promise<Vendor> => {
  const response = await apiClient.put<Vendor>(`/api/vendors/${vendorId}`, data);
  return response.data;
};

/**
 * Delete a vendor
 */
export const deleteVendor = async (vendorId: string): Promise<void> => {
  await apiClient.delete(`/api/vendors/${vendorId}`);
};

/**
 * Get vendor performance metrics
 */
export const getVendorPerformance = async (vendorId: string): Promise<VendorPerformanceMetrics> => {
  const response = await apiClient.get<VendorPerformanceMetrics>(`/api/vendors/${vendorId}/performance`);
  return response.data;
};

/**
 * ========================================
 * VENDOR CONTRACTS
 * ========================================
 */

/**
 * Get contracts for a vendor
 */
export const getVendorContracts = async (params: GetVendorContractsParams = {}): Promise<GetVendorContractsResponse> => {
  const response = await apiClient.get<GetVendorContractsResponse>('/api/vendor-contracts', { params });
  return response.data;
};

/**
 * Get a single contract by ID
 */
export const getContractById = async (contractId: string): Promise<VendorContract> => {
  const response = await apiClient.get<VendorContract>(`/api/vendor-contracts/${contractId}`);
  return response.data;
};

/**
 * Create a new contract
 */
export const createContract = async (data: Partial<VendorContract>): Promise<VendorContract> => {
  const response = await apiClient.post<VendorContract>('/api/vendor-contracts', data);
  return response.data;
};

/**
 * Update a contract
 */
export const updateContract = async (contractId: string, data: Partial<VendorContract>): Promise<VendorContract> => {
  const response = await apiClient.put<VendorContract>(`/api/vendor-contracts/${contractId}`, data);
  return response.data;
};

/**
 * Delete a contract
 */
export const deleteContract = async (contractId: string): Promise<void> => {
  await apiClient.delete(`/api/vendor-contracts/${contractId}`);
};

/**
 * ========================================
 * WORK ORDERS
 * ========================================
 */

/**
 * Get work orders with filters
 */
export const getWorkOrders = async (params: GetWorkOrdersParams = {}): Promise<GetWorkOrdersResponse> => {
  const response = await apiClient.get<GetWorkOrdersResponse>('/api/work-orders', { params });
  return response.data;
};

/**
 * Get a single work order by ID
 */
export const getWorkOrderById = async (workOrderId: string): Promise<WorkOrder> => {
  const response = await apiClient.get<WorkOrder>(`/api/work-orders/${workOrderId}`);
  return response.data;
};

/**
 * Create a new work order
 */
export const createWorkOrder = async (data: Partial<WorkOrder>): Promise<WorkOrder> => {
  const response = await apiClient.post<WorkOrder>('/api/work-orders', data);
  return response.data;
};

/**
 * Update a work order
 */
export const updateWorkOrder = async (workOrderId: string, data: Partial<WorkOrder>): Promise<WorkOrder> => {
  const response = await apiClient.put<WorkOrder>(`/api/work-orders/${workOrderId}`, data);
  return response.data;
};

/**
 * Delete a work order
 */
export const deleteWorkOrder = async (workOrderId: string): Promise<void> => {
  await apiClient.delete(`/api/work-orders/${workOrderId}`);
};

/**
 * ========================================
 * VENDOR RATINGS
 * ========================================
 */

/**
 * Get ratings for a vendor
 */
export const getVendorRatings = async (params: GetVendorRatingsParams = {}): Promise<GetVendorRatingsResponse> => {
  const response = await apiClient.get<GetVendorRatingsResponse>('/api/vendor-ratings', { params });
  return response.data;
};

/**
 * Get a single rating by ID
 */
export const getRatingById = async (ratingId: string): Promise<VendorRating> => {
  const response = await apiClient.get<VendorRating>(`/api/vendor-ratings/${ratingId}`);
  return response.data;
};

/**
 * Create a new vendor rating
 */
export const createRating = async (data: Partial<VendorRating>): Promise<VendorRating> => {
  const response = await apiClient.post<VendorRating>('/api/vendor-ratings', data);
  return response.data;
};

// Export all as a single object
export const vendorService = {
  // Vendors
  getVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deleteVendor,
  getVendorPerformance,
  
  // Contracts
  getVendorContracts,
  getContractById,
  createContract,
  updateContract,
  deleteContract,
  
  // Work Orders
  getWorkOrders,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrder,
  deleteWorkOrder,
  
  // Ratings
  getVendorRatings,
  getRatingById,
  createRating,
};

export default vendorService;
