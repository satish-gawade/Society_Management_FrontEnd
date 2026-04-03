import apiClient from './apiClient';
import type { Bill, Payment } from '../../api-types';

// ============================================
// Bill Service - Billing & Payment API
// ============================================

/**
 * Response structure for unit bills
 */
export interface GetUnitBillsResponse {
  bills: Bill[];
  summary: {
    totalPending: number;
    totalOverdue: number;
    totalPaid: number;
    pendingCount: number;
    overdueCount: number;
    paidCount: number;
  };
  unitInfo?: {
    unitId: string;
    unitNumber: string;
    buildingName?: string;
    wingName?: string;
  };
}

/**
 * Get all bills for a specific unit (resident view)
 * Returns current & past bills with totals and status
 */
export const getUnitBills = async (unitId: string): Promise<GetUnitBillsResponse> => {
  const response = await apiClient.get<GetUnitBillsResponse>(`/api/bills/${unitId}`);
  return response.data;
};

/**
 * Get a single bill by ID
 */
export const getBillById = async (billId: string): Promise<Bill> => {
  const response = await apiClient.get<Bill>(`/api/bills/detail/${billId}`);
  return response.data;
};

/**
 * Download bill PDF
 */
export const downloadBillPdf = async (billId: string): Promise<Blob> => {
  const response = await apiClient.get(`/api/bills/${billId}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Get payment history for a bill
 */
export const getBillPayments = async (billId: string): Promise<Payment[]> => {
  const response = await apiClient.get<Payment[]>(`/api/bills/${billId}/payments`);
  return response.data;
};

/**
 * Initiate payment for bills
 */
export interface InitiatePaymentRequest {
  billIds: string[];
  paymentMethod: 'UPI' | 'NetBanking' | 'Card' | 'Wallet';
  successUrl?: string;
  failureUrl?: string;
  cancelUrl?: string;
}

export interface InitiatePaymentResponse {
  paymentId: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
  status: string;
  redirectUrl?: string;
  upiDeepLink?: string;
  qrCode?: string;
}

export const initiatePayment = async (
  data: InitiatePaymentRequest
): Promise<InitiatePaymentResponse> => {
  const response = await apiClient.post<InitiatePaymentResponse>(
    '/api/payments/initiate',
    {
      ...data,
      successUrl: data.successUrl || `${window.location.origin}/billing/payment-success`,
      failureUrl: data.failureUrl || `${window.location.origin}/billing/payment-failure`,
      cancelUrl: data.cancelUrl || `${window.location.origin}/billing`,
    }
  );
  return response.data;
};

/**
 * Verify payment status
 */
export interface VerifyPaymentResponse {
  paymentId: string;
  status: 'Success' | 'Failed' | 'Pending' | 'Cancelled';
  amount: number;
  billIds: string[];
  transactionId?: string;
  message?: string;
}

export const verifyPayment = async (paymentId: string): Promise<VerifyPaymentResponse> => {
  const response = await apiClient.get<VerifyPaymentResponse>(
    `/api/payments/${paymentId}/verify`
  );
  return response.data;
};

/**
 * Get ledger entries for a unit
 */
export interface LedgerEntry {
  ledgerId: string;
  unitId: string;
  entryType: 'Debit' | 'Credit';
  description: string;
  amount: number;
  runningBalance: number;
  mode: string;
  referenceNumber?: string;
  createdAt: string;
}

export const getUnitLedger = async (unitId: string): Promise<LedgerEntry[]> => {
  const response = await apiClient.get<LedgerEntry[]>(`/api/ledger/${unitId}`);
  return response.data;
};

/**
 * Get payment receipt by payment ID
 */
export interface PaymentReceipt {
  receiptId: string;
  receiptNumber: string;
  paymentId: string;
  unitId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  billNumbers: string[];
  receiptDate: string;
  taxAmount?: number;
  totalAmount: number;
  narration?: string;
  createdBy: string;
}

export const getPaymentReceipt = async (paymentId: string): Promise<PaymentReceipt> => {
  const response = await apiClient.get<PaymentReceipt>(`/api/payments/${paymentId}/receipt`);
  return response.data;
};

/**
 * Download receipt PDF
 */
export const downloadReceiptPdf = async (paymentId: string): Promise<Blob> => {
  const response = await apiClient.get(`/api/payments/${paymentId}/receipt-pdf`, {
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (paymentId: string): Promise<Payment> => {
  const response = await apiClient.get<Payment>(`/api/payments/${paymentId}`);
  return response.data;
};

// Export all as a single object
export const billService = {
  getUnitBills,
  getBillById,
  downloadBillPdf,
  getBillPayments,
  initiatePayment,
  verifyPayment,
  getUnitLedger,
  getPaymentReceipt,
  downloadReceiptPdf,
  getPaymentById,
};
