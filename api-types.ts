/**
 * Society Management API - TypeScript Types
 * Auto-generated types for frontend integration
 * 
 * Usage:
 * Copy this file to your frontend project's types folder
 * Import types as needed: import { AuthResponse, User } from '@/types/api';
 */

// ============================================
// AUTHENTICATION TYPES
// ============================================

export interface RequestOtpRequest {
  mobile?: string;
  email?: string;
  societyId?: string;
  purpose: 'LOGIN' | 'REGISTRATION' | 'FORGOT_PASSWORD';
}

export interface OtpResponse {
  success: boolean;
  message: string;
  remainingAttempts?: number;
  cooldownUntil?: string;
  lockoutUntil?: string;
  isLockedOut: boolean;
  requestId?: string;
}

export interface VerifyOtpRequest {
  mobile: string;
  societyId?: string;
  otp: string;
  fullName?: string;
  email?: string;
  deviceType?: 'WEB' | 'MOBILE_ANDROID' | 'MOBILE_IOS';
}

export interface LoginRequest {
  username: string;
  password: string;
  societyId?: string;
  deviceType?: 'WEB' | 'MOBILE_ANDROID' | 'MOBILE_IOS';
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  refreshToken?: string;
  user?: UserInfo;
  message?: string;
  remainingAttempts?: number;
  lockoutUntil?: string;
  isLockedOut: boolean;
}

export interface UserInfo {
  userId: string;
  fullName?: string;
  mobile?: string;
  email?: string;
  societyId?: string;
  societyName?: string;
  roles: string[];
}

export interface RefreshTokenRequest {
  refreshToken: string;
  deviceType?: string;
}

export interface LogoutRequest {
  refreshToken?: string;
  logoutFromAllDevices: boolean;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
  tokensRevoked: number;
  activeSessions?: ActiveSession[];
}

export interface ActiveSession {
  deviceType: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  lastUsed: string;
  isCurrent: boolean;
}

// ============================================
// USER TYPES
// ============================================

export interface User {
  userId: string;
  societyId?: string;
  fullName?: string;
  mobile?: string;
  email?: string;
  profilePhotoUrl?: string;
  username?: string;
  status: number;
  createdAt: string;
  roles: string[];
  unitMemberships?: UnitMember[];
}

export interface CreateUserRequest {
  societyId: string;
  fullName: string;
  mobile: string;
  email?: string;
  roleIds?: number[];
}

export interface UpdateUserRequest {
  fullName?: string;
  email?: string;
  status?: number;
}

export interface UserSearchParams {
  societyId?: string;
  searchTerm?: string;
  role?: string;
  status?: number;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

// ============================================
// ROLE & PERMISSION TYPES
// ============================================

export interface Role {
  roleId: number;
  name: string;
  description?: string;
  isSystemRole: boolean;
  societyId?: string;
  societyName?: string;
  permissions: string[];
  createdAt: string;
  updatedAt?: string;
  userCount: number;
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  societyId?: string;
  permissions: string[];
}

export interface Permission {
  key: string;
  name: string;
  description: string;
  category: string;
}

export interface PermissionCategory {
  category: string;
  displayName: string;
  permissions: Permission[];
}

// ============================================
// SOCIETY TYPES
// ============================================

export interface Society {
  societyId: string;
  name: string;
  registrationNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  country?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactPersonName?: string;
  gstNumber?: string;
  panNumber?: string;
  totalBuildings?: number;
  totalUnits?: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateSocietyRequest {
  name: string;
  registrationNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  contactEmail?: string;
  contactPhone?: string;
}

// ============================================
// BUILDING & UNIT TYPES
// ============================================

export interface Building {
  buildingId: string;
  societyId: string;
  name: string;
  buildingNumber?: string;
  description?: string;
  totalFloors: number;
  totalWings: number;
  totalUnits: number;
  buildingType?: string;
  isActive: boolean;
  wings?: Wing[];
}

export interface Wing {
  wingId: string;
  buildingId: string;
  name: string;
  wingCode?: string;
  totalFloors: number;
  totalUnits: number;
  isActive: boolean;
}

export interface Unit {
  unitId: string;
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
  isActive: boolean;
  primaryOwner?: User;
  currentTenant?: User;
  members?: UnitMember[];
}

export interface UnitMember {
  memberId: string;
  unitId: string;
  userId: string;
  relationType: string;
  isPrimary: boolean;
  moveInDate?: string;
  moveOutDate?: string;
  isActive: boolean;
  user?: User;
}

export interface CreateUnitMemberRequest {
  unitId: string;
  userId: string;
  relationType: string;
  isPrimary: boolean;
  moveInDate?: string;
}

export interface UpdateUnitMemberRequest {
  relationType?: string;
  isPrimary?: boolean;
  moveInDate?: string;
  moveOutDate?: string;
  isActive?: boolean;
}

export interface GetUnitMembersResponse {
  members: UnitMember[];
  total: number;
}

// ============================================
// BILLING & PAYMENT TYPES
// ============================================

// Maintenance Settings & Billing Rules
export interface MaintenanceSetting {
  maintenanceSettingId: string;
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
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  createdBy: string;
}

export interface BillingRule {
  billingRuleId: string;
  societyId: string;
  maintenanceSettingId?: string;
  name: string;
  ruleType: 'Maintenance' | 'ParkingCharge' | 'WaterCharge' | 'CorpusFund' | 'NonOccupancyCharge' | 'Custom';
  calculationType: 'Fixed' | 'PerSqFt' | 'PerUnit' | 'Percentage' | 'Slab';
  amount: number;
  rate?: number;
  minAmount?: number;
  maxAmount?: number;
  applicability: 'All' | 'UnitType' | 'Building' | 'Wing' | 'Custom';
  appliesTo?: string; // JSON array of unit types, building IDs, etc.
  isRecurring: boolean;
  frequency?: 'Monthly' | 'Quarterly' | 'HalfYearly' | 'Yearly';
  effectiveFrom: string;
  effectiveTo?: string;
  isTaxable: boolean;
  taxPercentage?: number;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface SlabRate {
  slabRateId: string;
  billingRuleId: string;
  minValue: number;
  maxValue: number;
  rate: number;
  fixedAmount?: number;
  description?: string;
}

export interface TaxSetting {
  taxSettingId: string;
  societyId: string;
  taxName: string;
  taxType: 'GST' | 'VAT' | 'ServiceTax' | 'Other';
  taxPercentage: number;
  hsnCode?: string;
  sacCode?: string;
  taxAccountNumber?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
  applicableOn: 'Maintenance' | 'Parking' | 'All' | 'Custom';
}

// Bills & Bill Items
export interface Bill {
  billId: string;
  societyId: string;
  unitId: string;
  billNumber: string;
  billPeriodStart: string;
  billPeriodEnd: string;
  generatedAt: string;
  dueDate: string;
  amount: number;
  taxAmount?: number;
  lateFeeAmount?: number;
  adjustmentAmount?: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'Draft' | 'Generated' | 'Sent' | 'Pending' | 'PartiallyPaid' | 'Paid' | 'Overdue' | 'Cancelled' | 'WrittenOff';
  billType: 'Maintenance' | 'Penalty' | 'Adjustment' | 'Consolidated' | 'Other';
  description?: string;
  notes?: string;
  paidAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
  pdfUrl?: string;
  emailSentAt?: string;
  smsSentAt?: string;
  reminderCount: number;
  lastReminderAt?: string;
  isAutoGenerated: boolean;
  generatedBy?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt?: string;
  unit?: Unit;
  billItems?: BillItem[];
  payments?: Payment[];
}

export interface BillItem {
  billItemId: string;
  billId: string;
  billingRuleId?: string;
  itemName: string;
  itemDescription?: string;
  itemType: 'Maintenance' | 'Parking' | 'Water' | 'CorpusFund' | 'LateFee' | 'Penalty' | 'Adjustment' | 'Tax' | 'Other';
  quantity: number;
  rate: number;
  amount: number;
  taxPercentage?: number;
  taxAmount?: number;
  totalAmount: number;
  hsnCode?: string;
  sacCode?: string;
  sortOrder: number;
  isOptional: boolean;
  createdAt: string;
}

// Payments & Receipts
export interface Payment {
  paymentId: string;
  societyId: string;
  unitId: string;
  paymentNumber: string;
  amount: number;
  currency: string;
  paymentDate: string;
  paymentMethod: 'Cash' | 'Cheque' | 'NEFT' | 'RTGS' | 'UPI' | 'Card' | 'NetBanking' | 'Wallet' | 'Other';
  paymentStatus: 'Initiated' | 'Pending' | 'Processing' | 'Success' | 'Failed' | 'Cancelled' | 'Refunded';
  gatewayName?: string;
  gatewayTransactionId?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
  referenceNumber?: string;
  chequeNumber?: string;
  chequeDate?: string;
  bankName?: string;
  upiId?: string;
  cardLast4Digits?: string;
  cardType?: string;
  notes?: string;
  paidBy: string;
  collectedBy?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  failureReason?: string;
  refundAmount?: number;
  refundedAt?: string;
  refundReason?: string;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
  billPayments?: BillPayment[];
  receipt?: Receipt;
}

export interface BillPayment {
  billPaymentId: string;
  paymentId: string;
  billId: string;
  amountAllocated: number;
  allocationDate: string;
  createdAt: string;
}

export interface Receipt {
  receiptId: string;
  paymentId: string;
  societyId: string;
  unitId: string;
  receiptNumber: string;
  receiptDate: string;
  amount: number;
  paymentMethod: string;
  notes?: string;
  pdfUrl?: string;
  emailSentAt?: string;
  smsSentAt?: string;
  generatedBy: string;
  createdAt: string;
  payment?: Payment;
}

export interface PaymentWebhook {
  webhookId: string;
  paymentId?: string;
  gatewayName: string;
  eventType: string;
  payload: string; // JSON string
  signature?: string;
  isVerified: boolean;
  isProcessed: boolean;
  processedAt?: string;
  errorMessage?: string;
  retryCount: number;
  receivedAt: string;
  createdAt: string;
}

// Ledger
export interface LedgerEntry {
  ledgerId: string;
  societyId: string;
  unitId: string;
  entryDate: string;
  entryType: 'Debit' | 'Credit';
  transactionType: 'Bill' | 'Payment' | 'Adjustment' | 'LateFee' | 'Refund' | 'WriteOff' | 'Opening';
  description: string;
  amount: number;
  runningBalance: number;
  referenceType?: 'Bill' | 'Payment' | 'Adjustment';
  referenceId?: string;
  referenceNumber?: string;
  mode?: string;
  createdBy?: string;
  createdAt: string;
}

export interface LedgerSummary {
  unitId: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  closingBalance: number;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
  nextBillDueDate?: string;
  nextBillAmount?: number;
}

// Ledger Query Parameters
export interface GetLedgerEntriesParams {
  societyId?: number;
  unitId?: string;
  buildingId?: string;
  wingId?: string;
  startDate?: string;
  endDate?: string;
  entryType?: 'Debit' | 'Credit';
  transactionType?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface GetLedgerEntriesResponse {
  entries: LedgerEntry[];
  summary: LedgerSummary;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetUnitLedgerResponse {
  unitId: string;
  unit: Unit;
  summary: LedgerSummary;
  entries: LedgerEntry[];
}

export interface LedgerExportParams {
  societyId?: number;
  unitId?: string;
  buildingId?: string;
  wingId?: string;
  startDate?: string;
  endDate?: string;
  format: 'csv' | 'excel' | 'pdf';
}

// Payment Gateway Integration
export interface PaymentInitiateRequest {
  billIds: string[];
  paymentMethod: 'UPI' | 'NetBanking' | 'Card' | 'Wallet';
  successUrl: string;
  failureUrl: string;
  cancelUrl: string;
}

export interface PaymentInitiateResponse {
  paymentId: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
  status: string;
  redirectUrl?: string;
  upiDeepLink?: string;
  qrCode?: string;
}

export interface PaymentVerifyResponse {
  paymentId: string;
  status: 'Success' | 'Failed' | 'Pending';
  amount: number;
  transactionId?: string;
  message?: string;
}

// ============================================
// SCHEDULED JOBS & AUTOMATION
// ============================================

export interface ScheduledJobRun {
  jobRunId: string;
  jobName: string;
  societyId?: string;
  jobType: 'BillGeneration' | 'LateFeeCalculation' | 'PaymentReminder' | 'ReportGeneration' | 'DataSync' | 'Custom';
  status: 'Queued' | 'Running' | 'Completed' | 'Failed' | 'Cancelled' | 'PartialSuccess';
  triggerType: 'Scheduled' | 'Manual' | 'Webhook' | 'OnDemand';
  triggeredBy?: string;
  scheduledTime?: string;
  startedAt?: string;
  completedAt?: string;
  duration?: number; // milliseconds
  parameters?: string; // JSON
  result?: string; // JSON
  errorMessage?: string;
  recordsProcessed: number;
  recordsSucceeded: number;
  recordsFailed: number;
  logs?: string;
  createdAt: string;
}

export interface BillGenerationJobResult {
  societyId: string;
  periodStart: string;
  periodEnd: string;
  billsGenerated: number;
  billsFailed: number;
  totalAmount: number;
  unitsProcessed: number;
  pdfsGenerated: number;
  notificationsSent: number;
  ledgerEntriesCreated: number;
  errors?: Array<{
    unitId: string;
    unitNumber: string;
    error: string;
  }>;
}

export interface ScheduledJobConfig {
  jobConfigId: string;
  societyId?: string;
  jobName: string;
  jobType: string;
  cronExpression: string;
  isEnabled: boolean;
  parameters?: string; // JSON
  lastRunAt?: string;
  lastRunStatus?: string;
  nextRunAt?: string;
  failureCount: number;
  maxRetries: number;
  timeoutMinutes: number;
  notifyOnFailure: boolean;
  notificationEmails?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy: string;
}

// ============================================
// ID/NUMBER GENERATION SYSTEM
// ============================================

export interface NumberGeneratorConfig {
  configId: string;
  societyId?: string;
  entityType: 'Bill' | 'Payment' | 'Receipt' | 'Complaint' | 'User' | 'Unit' | 'Custom';
  prefix: string;
  includeYear: boolean;
  includeMonth: boolean;
  includeDate: boolean;
  separator: string;
  sequenceLength: number;
  sequenceStart: number;
  resetFrequency: 'Never' | 'Daily' | 'Monthly' | 'Quarterly' | 'Yearly';
  currentSequence: number;
  lastResetAt?: string;
  nextResetAt?: string;
  format: string; // Display format e.g., "BIL-YYYYMM-#####"
  sample: string; // Sample number e.g., "BIL-202603-00001"
  isActive: boolean;
  enableAudit: boolean;
  createdAt: string;
  updatedAt?: string;
  createdBy: string;
}

export interface GeneratedNumber {
  numberId: string;
  configId: string;
  entityType: string;
  entityId: string;
  generatedNumber: string;
  sequenceValue: number;
  generatedAt: string;
  period: string; // e.g., "2026-03" for monthly reset
  isActive: boolean;
}

export interface NumberGeneratorAuditLog {
  auditId: string;
  configId: string;
  action: 'Generated' | 'Reset' | 'ConfigUpdated' | 'Collision' | 'Retry';
  oldValue?: string;
  newValue?: string;
  sequenceValue?: number;
  period?: string;
  details?: string;
  createdAt: string;
  createdBy?: string;
}

// ============================================
// COMPLAINT TYPES
// ============================================

export interface Complaint {
  complaintId: string;
  societyId: string;
  unitId?: string;
  categoryId: string;
  complaintNumber: string;
  subject: string;
  description: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  priority: number;
  status: 'Open' | 'InProgress' | 'OnHold' | 'Resolved' | 'Closed' | 'Reopened';
  subStatus?: string;
  location?: string;
  raisedBy: string;
  raisedAt: string;
  assignedTo?: string;
  assignedVendorId?: string;
  expectedResolutionDate?: string;
  resolvedAt?: string;
  rating?: number;
  feedback?: string;
  isEscalated: boolean;
  slaBreached: boolean;
  attachments?: ComplaintAttachment[];
  comments?: ComplaintComment[];
  category?: ComplaintCategory;
}

export interface ComplaintCategory {
  categoryId: string;
  name: string;
  code: string;
  description?: string;
  defaultPriority: number;
  expectedResolutionHours?: number;
}

export interface ComplaintAttachment {
  attachmentId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  contentType: string;
  uploadedAt: string;
}

export interface ComplaintComment {
  commentId: string;
  content: string;
  commentType: 'Public' | 'Internal';
  createdBy: string;
  createdAt: string;
  isEdited: boolean;
}

export interface CreateComplaintRequest {
  categoryId: string;
  subject: string;
  description: string;
  urgency: string;
  location?: string;
  unitId?: string;
  attachments?: File[];
}

// ============================================
// VISITOR TYPES
// ============================================

export interface Visitor {
  visitorId: string;
  societyId: string;
  unitId: string;
  passNumber: string;
  name: string;
  mobile: string;
  email?: string;
  photoUrl?: string;
  purpose: string;
  purposeDetails?: string;
  companyName?: string;
  numberOfVisitors: number;
  hasVehicle: boolean;
  vehicleType?: string;
  vehicleNumber?: string;
  entryTime: string;
  exitTime?: string;
  status: 'CheckedIn' | 'CheckedOut' | 'Denied' | 'Cancelled';
  entryGate?: string;
  exitGate?: string;
  isPreApproved: boolean;
  residentApproved?: boolean;
}

export interface VisitorCheckInRequest {
  unitId: string;
  name: string;
  mobile: string;
  purpose: string;
  purposeDetails?: string;
  companyName?: string;
  numberOfVisitors?: number;
  hasVehicle?: boolean;
  vehicleType?: string;
  vehicleNumber?: string;
  entryGate?: string;
  photo?: File;
}

export interface VisitorPreApproval {
  preApprovalId: string;
  unitId: string;
  visitorName: string;
  visitorMobile: string;
  purpose: string;
  expectedDate: string;
  expectedTimeFrom?: string;
  expectedTimeTo?: string;
  numberOfVisitors: number;
  vehicleNumber?: string;
  status: string;
  qrCode?: string;
  expiresAt: string;
  createdBy?: string;
  createdAt?: string;
}

export interface CreatePreApprovalRequest {
  unitId: string;
  visitorName: string;
  visitorMobile: string;
  purpose: string;
  expectedDate: string;
  expectedTimeFrom?: string;
  expectedTimeTo?: string;
  numberOfVisitors?: number;
  vehicleNumber?: string;
  validityHours?: number;
}

export interface QRValidationRequest {
  qrCode: string;
  gateId?: string;
}

export interface QRValidationResponse {
  isValid: boolean;
  visitor?: Visitor;
  preApproval?: VisitorPreApproval;
  message: string;
  allowEntry: boolean;
  validationDetails?: {
    isExpired: boolean;
    isAlreadyUsed: boolean;
    isBlacklisted: boolean;
    unitInfo?: {
      unitNumber: string;
      buildingName?: string;
      ownerName?: string;
    };
  };
}

export interface VisitorEntryRequest {
  visitorName: string;
  visitorMobile: string;
  visitorEmail?: string;
  visitorType: 'Guest' | 'Delivery' | 'ServiceProvider' | 'Contractor' | 'Staff' | 'Other';
  unitId: string;
  purposeOfVisit: string;
  numberOfVisitors?: number;
  vehicleNumber?: string;
  photoBase64?: string;
  idProofType?: 'Aadhaar' | 'PAN' | 'DrivingLicense' | 'Passport' | 'VoterID' | 'Other';
  idProofNumber?: string;
  gateId?: string;
  preApprovalId?: string;
}

export interface VisitorExitRequest {
  visitorId: string;
  exitTime?: string;
  remarks?: string;
}

export interface OfflineQueueItem {
  queueId: string;
  action: 'CHECK_IN' | 'CHECK_OUT' | 'QR_SCAN';
  data: VisitorEntryRequest | VisitorExitRequest | QRValidationRequest;
  timestamp: string;
  retryCount: number;
  status: 'PENDING' | 'SYNCING' | 'FAILED' | 'COMPLETED';
  errorMessage?: string;
}

// ============================================
// DELIVERY TYPES
// ============================================

export interface Delivery {
  deliveryId: string;
  societyId: string;
  unitId: string;
  passNumber: string;
  courierCompany?: string;
  courierPersonName?: string;
  awbNumber?: string;
  deliveryType: string;
  packageCount: number;
  status: 'Pending' | 'ReadyForPickup' | 'Collected' | 'Returned';
  entryTime: string;
  collectedAt?: string;
  collectedBy?: string;
  receivedBy?: string;
  packagePhotoUrl?: string;
}

// ============================================
// ANNOUNCEMENT TYPES
// ============================================

export interface Announcement {
  announcementId: string;
  societyId: string;
  announcementNumber: string;
  title: string;
  content: string;
  category: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Draft' | 'Published' | 'Expired' | 'Archived';
  publishedAt?: string;
  expiresAt?: string;
  isPinned: boolean;
  viewCount: number;
  attachments?: AnnouncementAttachment[];
}

export interface AnnouncementAttachment {
  attachmentId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  contentType: string;
}

export interface CreateAnnouncementRequest {
  title: string;
  content: string;
  category: string;
  priority: string;
  targetAudience?: string;
  targetBuildingIds?: string[];
  expiresAt?: string;
  isPinned?: boolean;
  sendPushNotification?: boolean;
  sendEmail?: boolean;
}

// ============================================
// MESSAGING TYPES (Enhanced Announcements)
// ============================================

export interface Message {
  messageId: string;
  societyId: string;
  messageNumber: string;
  title: string;
  content: string;
  category: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Draft' | 'Scheduled' | 'Sending' | 'Sent' | 'Failed';
  templateId?: string;
  templateVariables?: Record<string, string>;
  
  // Audience targeting
  targetType: 'All' | 'Buildings' | 'Wings' | 'Units' | 'Users';
  targetBuildingIds?: string[];
  targetWingIds?: string[];
  targetUnitIds?: string[];
  targetUserIds?: string[];
  
  // Delivery channels
  sendPush: boolean;
  sendSms: boolean;
  sendEmail: boolean;
  
  // Scheduling
  scheduledAt?: string;
  sentAt?: string;
  
  // Delivery tracking
  totalRecipients: number;
  deliveryStats: MessageDeliveryStats;
  
  // Acknowledgment
  requiresAck: boolean;
  ackDeadline?: string;
  ackCount: number;
  
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  
  attachments?: MessageAttachment[];
}

export interface MessageDeliveryStats {
  push: {
    sent: number;
    delivered: number;
    failed: number;
    read: number;
  };
  sms: {
    sent: number;
    delivered: number;
    failed: number;
  };
  email: {
    sent: number;
    delivered: number;
    opened: number;
    failed: number;
  };
}

export interface MessageAttachment {
  attachmentId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  contentType: string;
  uploadedAt: string;
}

export interface CreateMessageRequest {
  title: string;
  content: string;
  category: string;
  priority: string;
  templateId?: string;
  templateVariables?: Record<string, string>;
  
  // Audience
  targetType: string;
  targetBuildingIds?: string[];
  targetWingIds?: string[];
  targetUnitIds?: string[];
  targetUserIds?: string[];
  
  // Channels
  sendPush: boolean;
  sendSms: boolean;
  sendEmail: boolean;
  
  // Scheduling
  scheduledAt?: string;
  
  // Acknowledgment
  requiresAck?: boolean;
  ackDeadline?: string;
  
  // Attachments
  attachments?: File[];
}

export interface MessageTemplate {
  templateId: string;
  societyId: string;
  name: string;
  category: string;
  subject: string;
  content: string;
  variables: string[]; // e.g., ["userName", "unitNumber", "amount"]
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface MessageRecipient {
  recipientId: string;
  messageId: string;
  userId: string;
  userName: string;
  mobile?: string;
  email?: string;
  unitNumber?: string;
  
  // Delivery status per channel
  pushStatus?: 'Pending' | 'Sent' | 'Delivered' | 'Failed' | 'Read';
  pushSentAt?: string;
  pushDeliveredAt?: string;
  pushReadAt?: string;
  
  smsStatus?: 'Pending' | 'Sent' | 'Delivered' | 'Failed';
  smsSentAt?: string;
  smsDeliveredAt?: string;
  
  emailStatus?: 'Pending' | 'Sent' | 'Delivered' | 'Opened' | 'Failed';
  emailSentAt?: string;
  emailDeliveredAt?: string;
  emailOpenedAt?: string;
  
  // Acknowledgment
  isAcknowledged: boolean;
  acknowledgedAt?: string;
  ackNote?: string;
}

export interface MessageAnalytics {
  messageId: string;
  message: Message;
  
  // Overview stats
  totalRecipients: number;
  totalAcknowledged: number;
  ackPercentage: number;
  
  // Channel stats
  deliveryStats: MessageDeliveryStats;
  
  // Timeline data
  deliveryTimeline: {
    timestamp: string;
    pushDelivered: number;
    smsDelivered: number;
    emailDelivered: number;
  }[];
  
  // Recipient list
  recipients: MessageRecipient[];
  
  // Acknowledgment timeline
  ackTimeline: {
    timestamp: string;
    count: number;
  }[];
}

export interface GetMessagesParams {
  status?: string;
  category?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface GetMessagesResponse {
  messages: Message[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export interface AudiencePreview {
  targetType: string;
  totalRecipients: number;
  recipientBreakdown: {
    buildings?: { buildingId: string; buildingName: string; count: number }[];
    wings?: { wingId: string; wingName: string; count: number }[];
    units?: { unitId: string; unitNumber: string; count: number }[];
    users?: { userId: string; userName: string; mobile?: string; email?: string }[];
  };
}

export interface SendMessageRequest {
  messageId: string;
  sendNow?: boolean;
  scheduledAt?: string;
}

export interface AcknowledgeMessageRequest {
  messageId: string;
  note?: string;
}

// Resident Inbox
export interface GetMyMessagesParams {
  isRead?: boolean;
  isAcknowledged?: boolean;
  category?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface MyMessage {
  message: Message;
  recipient: MessageRecipient;
}

export interface GetMyMessagesResponse {
  messages: MyMessage[];
  unreadCount: number;
  unacknowledgedCount: number;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export interface MarkAsReadRequest {
  messageId: string;
}

// ============================================
// VENDOR TYPES
// ============================================

export interface Vendor {
  vendorId: string;
  societyId: string;
  vendorCode: string;
  name: string;
  companyName?: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  gstNumber?: string;
  serviceCategories?: string;
  rating?: number;
  totalRatings: number;
  status: 'Active' | 'Inactive' | 'Blacklisted';
  isPreferred: boolean;
}

export interface VendorContract {
  contractId: string;
  vendorId: string;
  contractNumber: string;
  title: string;
  description?: string;
  contractType: string;
  contractValue: number;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Expired' | 'Terminated';
  autoRenewal: boolean;
}

export interface WorkOrder {
  workOrderId: string;
  vendorId: string;
  complaintId?: string;
  workOrderNumber: string;
  title: string;
  description: string;
  workType: string;
  priority: string;
  status: string;
  scheduledDate?: string;
  startedAt?: string;
  completedAt?: string;
  estimatedCost?: number;
  actualCost?: number;
}

// Vendor Ratings
export interface VendorRating {
  ratingId: string;
  vendorId: string;
  workOrderId?: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  comment?: string;
  serviceCategory?: string;
  ratedAt: string;
  createdAt: string;
}

// Vendor Query Parameters
export interface GetVendorsParams {
  societyId?: number;
  status?: 'Active' | 'Inactive' | 'Blacklisted';
  serviceCategory?: string;
  isPreferred?: boolean;
  search?: string;
  minRating?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface GetVendorsResponse {
  vendors: Vendor[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export interface GetVendorContractsParams {
  vendorId?: string;
  status?: 'Active' | 'Expired' | 'Terminated';
  page?: number;
  limit?: number;
}

export interface GetVendorContractsResponse {
  contracts: VendorContract[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export interface GetWorkOrdersParams {
  vendorId?: string;
  status?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface GetWorkOrdersResponse {
  workOrders: WorkOrder[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export interface GetVendorRatingsParams {
  vendorId?: string;
  minRating?: number;
  page?: number;
  limit?: number;
}

export interface GetVendorRatingsResponse {
  ratings: VendorRating[];
  averageRating: number;
  totalRatings: number;
  ratingDistribution: {
    rating: number;
    count: number;
  }[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export interface VendorPerformanceMetrics {
  vendorId: string;
  averageRating: number;
  totalWorkOrders: number;
  completedWorkOrders: number;
  onTimeCompletionRate: number;
  averageCompletionTime: number; // in hours
  totalRevenue: number;
  activeContracts: number;
}

export interface CreateVendorRequest {
  societyId: string;
  name: string;
  companyName?: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  gstNumber?: string;
  serviceCategories?: string;
  isPreferred?: boolean;
}

export interface UpdateVendorRequest {
  name?: string;
  companyName?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  gstNumber?: string;
  serviceCategories?: string;
  status?: 'Active' | 'Inactive' | 'Blacklisted';
  isPreferred?: boolean;
}

// ============================================
// EXPENSE TYPES
// ============================================

export interface ExpenseCategory {
  categoryId: string;
  societyId: string;
  parentCategoryId?: string;
  name: string;
  code: string;
  description?: string;
  categoryType: 'Expense' | 'Income';
  budgetAmount?: number;
  isActive: boolean;
}

export interface Expense {
  expenseId: string;
  societyId: string;
  categoryId: string;
  vendorId?: string;
  expenseNumber: string;
  title: string;
  description?: string;
  amount: number;
  taxAmount?: number;
  totalAmount: number;
  expenseDate: string;
  dueDate?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  paymentStatus: 'Unpaid' | 'PartiallyPaid' | 'Paid';
  category?: ExpenseCategory;
  vendor?: Vendor;
}

// ============================================
// REPORT TYPES
// ============================================

export interface DashboardKpi {
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  occupancyRate: number;
  totalBillsGenerated: number;
  totalBillAmount: number;
  totalCollected: number;
  collectionRate: number;
  pendingAmount: number;
  overdueAmount: number;
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  avgResolutionTime: number;
  totalVisitorsToday: number;
  totalDeliveriesToday: number;
}

export interface BillingReport {
  startDate: string;
  endDate: string;
  totalBills: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  collectionRate: number;
  billsByStatus: Record<string, number>;
  billsByMonth: MonthlyData[];
}

export interface MonthlyData {
  month: string;
  year: number;
  amount: number;
  count: number;
}

// ============================================
// SYNC TYPES (Mobile App)
// ============================================

export interface SyncBatchRequest {
  deviceId: string;
  deviceType: string;
  appVersion: string;
  lastSyncTimestamp?: string;
  societyId?: string;
  operations: SyncOperation[];
  mediaUploads?: SyncMediaUpload[];
}

export interface SyncOperation {
  tempId: string;
  entityType: string;
  operationType: 'Create' | 'Update' | 'Delete';
  sequenceNumber: number;
  clientTimestamp: string;
  serverId?: string;
  data: Record<string, any>;
  mediaTempIds?: string[];
}

export interface SyncMediaUpload {
  tempMediaId: string;
  operationTempId: string;
  mediaType: string;
  fieldName: string;
  fileName: string;
  contentType: string;
  base64Content: string;
}

export interface SyncBatchResponse {
  sessionId: string;
  status: 'Completed' | 'PartiallyCompleted' | 'Failed';
  serverTimestamp: string;
  results: SyncOperationResult[];
  mediaResults?: SyncMediaResult[];
  errorMessage?: string;
}

export interface SyncOperationResult {
  tempId: string;
  serverId?: string;
  status: 'Success' | 'Failed' | 'Skipped' | 'Conflict';
  errorCode?: string;
  errorMessage?: string;
}

export interface SyncMediaResult {
  tempMediaId: string;
  serverUrl?: string;
  status: 'Uploaded' | 'Failed';
  errorMessage?: string;
}

// ============================================
// COMMON TYPES
// ============================================

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface SearchParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  searchTerm?: string;
}

export interface DateRangeParams {
  startDate?: string;
  endDate?: string;
}

// ============================================
// CONSTANTS
// ============================================

export const ROLES = {
  SUPER_ADMIN: 'SuperAdmin',
  SOCIETY_ADMIN: 'SocietyAdmin',
  RESIDENT: 'Resident',
  SECURITY_GUARD: 'SecurityGuard',
  ACCOUNTANT: 'Accountant',
  MAINTENANCE_STAFF: 'MaintenanceStaff'
} as const;

export const COMPLAINT_STATUS = {
  OPEN: 'Open',
  IN_PROGRESS: 'InProgress',
  ON_HOLD: 'OnHold',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REOPENED: 'Reopened'
} as const;

export const BILL_STATUS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  OVERDUE: 'Overdue',
  CANCELLED: 'Cancelled'
} as const;

export const VISITOR_STATUS = {
  CHECKED_IN: 'CheckedIn',
  CHECKED_OUT: 'CheckedOut',
  DENIED: 'Denied',
  CANCELLED: 'Cancelled'
} as const;

export const OCCUPANCY_STATUS = {
  VACANT: 'Vacant',
  OCCUPIED: 'Occupied',
  UNDER_MAINTENANCE: 'UnderMaintenance'
} as const;

export type RoleType = typeof ROLES[keyof typeof ROLES];
export type ComplaintStatusType = typeof COMPLAINT_STATUS[keyof typeof COMPLAINT_STATUS];
export type BillStatusType = typeof BILL_STATUS[keyof typeof BILL_STATUS];
export type VisitorStatusType = typeof VISITOR_STATUS[keyof typeof VISITOR_STATUS];
export type OccupancyStatusType = typeof OCCUPANCY_STATUS[keyof typeof OCCUPANCY_STATUS];

// ============================================
// PROFILE MANAGEMENT TYPES
// ============================================

export interface UpdateProfileRequest {
  fullName?: string;
  email?: string;
}

export interface RequestMobileOtpRequest {
  newMobile: string;
}

export interface VerifyMobileOtpRequest {
  newMobile: string;
  otp: string;
}

export interface UpdateMobileResponse {
  success: boolean;
  message: string;
  mobile: string;
}
