import apiClient from './apiClient';
import type {
  MaintenanceSetting,
  BillingRule,
  SlabRate,
  TaxSetting,
  Bill,
  LedgerEntry,
  LedgerSummary,
  Receipt,
  Payment,
  GetLedgerEntriesParams,
  GetLedgerEntriesResponse,
  GetUnitLedgerResponse,
  LedgerExportParams,
} from '../../api-types';

// ============================================
// Admin Billing Service - Rule Management & Bill Generation
// ============================================

/**
 * ========================================
 * MAINTENANCE SETTINGS / BILLING RULES
 * ========================================
 */

/**
 * Get all maintenance settings for a society
 */
export const getMaintenanceSettings = async (
  societyId: string
): Promise<MaintenanceSetting[]> => {
  const response = await apiClient.get<MaintenanceSetting[]>(
    `/api/maintenance-settings`,
    { params: { societyId } }
  );
  return response.data;
};

/**
 * Get a single maintenance setting by ID
 */
export const getMaintenanceSettingById = async (
  maintenanceSettingId: string
): Promise<MaintenanceSetting> => {
  const response = await apiClient.get<MaintenanceSetting>(
    `/api/maintenance-settings/${maintenanceSettingId}`
  );
  return response.data;
};

/**
 * Create a new maintenance setting
 */
export interface CreateMaintenanceSettingRequest {
  societyId: string;
  name: string;
  description?: string;
  calculationType: 'Fixed' | 'PerSqFt' | 'Slab';
  baseAmount: number;
  ratePerSqFt?: number;
  effectiveFrom: string;
  effectiveTo?: string;
  billingCycleDay: number;
  dueDayOfMonth: number;
  lateFeeType: 'None' | 'Fixed' | 'Percentage';
  lateFeeAmount?: number;
  lateFeePercentage?: number;
  gracePeriodDays: number;
}

export const createMaintenanceSetting = async (
  data: CreateMaintenanceSettingRequest
): Promise<MaintenanceSetting> => {
  const response = await apiClient.post<MaintenanceSetting>(
    '/api/maintenance-settings',
    data
  );
  return response.data;
};

/**
 * Update an existing maintenance setting
 */
export interface UpdateMaintenanceSettingRequest {
  name?: string;
  description?: string;
  calculationType?: 'Fixed' | 'PerSqFt' | 'Slab';
  baseAmount?: number;
  ratePerSqFt?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
  billingCycleDay?: number;
  dueDayOfMonth?: number;
  lateFeeType?: 'None' | 'Fixed' | 'Percentage';
  lateFeeAmount?: number;
  lateFeePercentage?: number;
  gracePeriodDays?: number;
  isActive?: boolean;
}

export const updateMaintenanceSetting = async (
  maintenanceSettingId: string,
  data: UpdateMaintenanceSettingRequest
): Promise<MaintenanceSetting> => {
  const response = await apiClient.put<MaintenanceSetting>(
    `/api/maintenance-settings/${maintenanceSettingId}`,
    data
  );
  return response.data;
};

/**
 * Delete a maintenance setting
 */
export const deleteMaintenanceSetting = async (
  maintenanceSettingId: string
): Promise<void> => {
  await apiClient.delete(`/api/maintenance-settings/${maintenanceSettingId}`);
};

/**
 * Get all billing rules for a society
 */
export const getBillingRules = async (societyId: string): Promise<BillingRule[]> => {
  const response = await apiClient.get<BillingRule[]>(`/api/billing-rules`, {
    params: { societyId },
  });
  return response.data;
};

/**
 * Create a new billing rule
 */
export interface CreateBillingRuleRequest {
  societyId: string;
  maintenanceSettingId?: string;
  name: string;
  ruleType: string;
  calculationType: string;
  amount: number;
  rate?: number;
  minAmount?: number;
  maxAmount?: number;
  applicability: string;
  appliesTo?: string;
  isRecurring: boolean;
  frequency?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  isTaxable: boolean;
  taxPercentage?: number;
  priority: number;
}

export const createBillingRule = async (
  data: CreateBillingRuleRequest
): Promise<BillingRule> => {
  const response = await apiClient.post<BillingRule>('/api/billing-rules', data);
  return response.data;
};

/**
 * Update a billing rule
 */
export const updateBillingRule = async (
  billingRuleId: string,
  data: Partial<CreateBillingRuleRequest>
): Promise<BillingRule> => {
  const response = await apiClient.put<BillingRule>(
    `/api/billing-rules/${billingRuleId}`,
    data
  );
  return response.data;
};

/**
 * Delete a billing rule
 */
export const deleteBillingRule = async (billingRuleId: string): Promise<void> => {
  await apiClient.delete(`/api/billing-rules/${billingRuleId}`);
};

/**
 * Get slab rates for a billing rule
 */
export const getSlabRates = async (billingRuleId: string): Promise<SlabRate[]> => {
  const response = await apiClient.get<SlabRate[]>(
    `/api/billing-rules/${billingRuleId}/slabs`
  );
  return response.data;
};

/**
 * Create slab rate
 */
export interface CreateSlabRateRequest {
  minValue: number;
  maxValue: number;
  rate: number;
  fixedAmount?: number;
  description?: string;
}

export const createSlabRate = async (
  billingRuleId: string,
  data: CreateSlabRateRequest
): Promise<SlabRate> => {
  const response = await apiClient.post<SlabRate>(
    `/api/billing-rules/${billingRuleId}/slabs`,
    data
  );
  return response.data;
};

/**
 * ========================================
 * BILL GENERATION
 * ========================================
 */

/**
 * Generate bills for a billing period
 */
export interface GenerateBillsRequest {
  societyId: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  unitIds?: string[]; // Optional: generate for specific units only
  buildingIds?: string[]; // Optional: generate for specific buildings
  maintenanceSettingId?: string; // Optional: use specific setting
  sendNotifications?: boolean;
  generatePdf?: boolean;
}

export interface GenerateBillsResponse {
  success: number;
  failed: number;
  total: number;
  billsGenerated: string[]; // Array of bill IDs
  errors?: Array<{
    unitId: string;
    unitNumber: string;
    error: string;
  }>;
  summary: {
    totalAmount: number;
    totalUnits: number;
    averageBillAmount: number;
  };
}

export const generateBills = async (
  data: GenerateBillsRequest
): Promise<GenerateBillsResponse> => {
  const response = await apiClient.post<GenerateBillsResponse>(
    '/api/bills/generate',
    data
  );
  return response.data;
};

/**
 * Preview bill calculation for a unit
 */
export interface PreviewBillRequest {
  unitId: string;
  periodStart: string;
  periodEnd: string;
  maintenanceSettingId?: string;
}

export interface PreviewBillResponse {
  unitId: string;
  unitNumber: string;
  periodStart: string;
  periodEnd: string;
  items: Array<{
    itemName: string;
    itemType: string;
    quantity: number;
    rate: number;
    amount: number;
    taxPercentage?: number;
    taxAmount?: number;
    totalAmount: number;
  }>;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  dueDate: string;
}

export const previewBill = async (
  data: PreviewBillRequest
): Promise<PreviewBillResponse> => {
  const response = await apiClient.post<PreviewBillResponse>(
    '/api/bills/preview',
    data
  );
  return response.data;
};

/**
 * Get all bills for admin view (with filters)
 */
export interface GetBillsAdminParams {
  societyId: string;
  buildingId?: string;
  unitId?: string;
  status?: string;
  billType?: string;
  periodStart?: string;
  periodEnd?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface GetBillsAdminResponse {
  bills: Bill[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  summary: {
    totalAmount: number;
    totalPending: number;
    totalPaid: number;
    totalOverdue: number;
  };
}

export const getBillsAdmin = async (
  params: GetBillsAdminParams
): Promise<GetBillsAdminResponse> => {
  const response = await apiClient.get<GetBillsAdminResponse>('/api/bills/admin', {
    params,
  });
  return response.data;
};

/**
 * Approve a bill (change from Draft to Generated)
 */
export const approveBill = async (billId: string): Promise<Bill> => {
  const response = await apiClient.post<Bill>(`/api/bills/${billId}/approve`);
  return response.data;
};

/**
 * Cancel a bill
 */
export interface CancelBillRequest {
  reason: string;
}

export const cancelBill = async (
  billId: string,
  data: CancelBillRequest
): Promise<Bill> => {
  const response = await apiClient.post<Bill>(`/api/bills/${billId}/cancel`, data);
  return response.data;
};

/**
 * Send bill notifications (email/SMS)
 */
export interface SendBillNotificationsRequest {
  billIds: string[];
  sendEmail?: boolean;
  sendSms?: boolean;
}

export interface SendBillNotificationsResponse {
  sent: number;
  failed: number;
  errors?: Array<{
    billId: string;
    error: string;
  }>;
}

export const sendBillNotifications = async (
  data: SendBillNotificationsRequest
): Promise<SendBillNotificationsResponse> => {
  const response = await apiClient.post<SendBillNotificationsResponse>(
    '/api/bills/send-notifications',
    data
  );
  return response.data;
};

/**
 * Calculate late fees for overdue bills
 */
export interface CalculateLateFeeRequest {
  billId: string;
  asOfDate?: string; // Default: current date
}

export interface CalculateLateFeeResponse {
  billId: string;
  originalAmount: number;
  daysOverdue: number;
  lateFeeAmount: number;
  totalAmount: number;
  lateFeeBreakdown?: Array<{
    description: string;
    amount: number;
  }>;
}

export const calculateLateFee = async (
  data: CalculateLateFeeRequest
): Promise<CalculateLateFeeResponse> => {
  const response = await apiClient.post<CalculateLateFeeResponse>(
    '/api/bills/calculate-late-fee',
    data
  );
  return response.data;
};

/**
 * Apply late fees to overdue bills
 */
export interface ApplyLateFeesRequest {
  societyId: string;
  asOfDate?: string;
  unitIds?: string[];
}

export interface ApplyLateFeesResponse {
  billsUpdated: number;
  totalLateFees: number;
  updatedBills: string[]; // Bill IDs
}

export const applyLateFees = async (
  data: ApplyLateFeesRequest
): Promise<ApplyLateFeesResponse> => {
  const response = await apiClient.post<ApplyLateFeesResponse>(
    '/api/bills/apply-late-fees',
    data
  );
  return response.data;
};

/**
 * ========================================
 * TAX SETTINGS
 * ========================================
 */

/**
 * Get tax settings for a society
 */
export const getTaxSettings = async (societyId: string): Promise<TaxSetting[]> => {
  const response = await apiClient.get<TaxSetting[]>(`/api/tax-settings`, {
    params: { societyId },
  });
  return response.data;
};

/**
 * Create tax setting
 */
export interface CreateTaxSettingRequest {
  societyId: string;
  taxName: string;
  taxType: string;
  taxPercentage: number;
  hsnCode?: string;
  sacCode?: string;
  taxAccountNumber?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  applicableOn: string;
}

export const createTaxSetting = async (
  data: CreateTaxSettingRequest
): Promise<TaxSetting> => {
  const response = await apiClient.post<TaxSetting>('/api/tax-settings', data);
  return response.data;
};

/**
 * ========================================
 * LEDGER & RECEIPTS
 * ========================================
 */

/**
 * Get ledger entries with filters and pagination
 */
export const getLedgerEntries = async (
  params: GetLedgerEntriesParams = {}
): Promise<GetLedgerEntriesResponse> => {
  const response = await apiClient.get<GetLedgerEntriesResponse>('/api/billing/ledger', { params });
  return response.data;
};

/**
 * Get ledger for a specific unit
 */
export const getUnitLedger = async (unitId: string): Promise<GetUnitLedgerResponse> => {
  const response = await apiClient.get<GetUnitLedgerResponse>(`/api/billing/ledger/unit/${unitId}`);
  return response.data;
};

/**
 * Get ledger summary for a unit
 */
export const getUnitLedgerSummary = async (unitId: string): Promise<LedgerSummary> => {
  const response = await apiClient.get<LedgerSummary>(`/api/billing/ledger/unit/${unitId}/summary`);
  return response.data;
};

/**
 * Get a specific ledger entry by ID
 */
export const getLedgerEntryById = async (ledgerId: string): Promise<LedgerEntry> => {
  const response = await apiClient.get<LedgerEntry>(`/api/billing/ledger/${ledgerId}`);
  return response.data;
};

/**
 * Export ledger entries to CSV/Excel/PDF
 */
export const exportLedger = async (params: LedgerExportParams): Promise<Blob> => {
  const response = await apiClient.get('/api/billing/ledger/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Get receipt by ID
 */
export const getReceiptById = async (receiptId: string): Promise<Receipt> => {
  const response = await apiClient.get<Receipt>(`/api/billing/receipts/${receiptId}`);
  return response.data;
};

/**
 * Download receipt PDF
 */
export const downloadReceiptPdf = async (receiptId: string): Promise<Blob> => {
  const response = await apiClient.get(`/api/billing/receipts/${receiptId}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (paymentId: string): Promise<Payment> => {
  const response = await apiClient.get<Payment>(`/api/billing/payments/${paymentId}`);
  return response.data;
};

/**
 * Get receipts for a payment
 */
export const getPaymentReceipts = async (paymentId: string): Promise<Receipt[]> => {
  const response = await apiClient.get<{ receipts: Receipt[] }>(`/api/billing/payments/${paymentId}/receipts`);
  return response.data.receipts;
};

// Export all as a single object
export const adminBillingService = {
  // Maintenance Settings
  getMaintenanceSettings,
  getMaintenanceSettingById,
  createMaintenanceSetting,
  updateMaintenanceSetting,
  deleteMaintenanceSetting,
  
  // Billing Rules
  getBillingRules,
  createBillingRule,
  updateBillingRule,
  deleteBillingRule,
  getSlabRates,
  createSlabRate,
  
  // Bill Generation
  generateBills,
  previewBill,
  getBillsAdmin,
  approveBill,
  cancelBill,
  sendBillNotifications,
  calculateLateFee,
  applyLateFees,
  
  // Tax Settings
  getTaxSettings,
  createTaxSetting,
  
  // Ledger & Receipts
  getLedgerEntries,
  getUnitLedger,
  getUnitLedgerSummary,
  getLedgerEntryById,
  exportLedger,
  getReceiptById,
  downloadReceiptPdf,
  getPaymentById,
  getPaymentReceipts,
};
