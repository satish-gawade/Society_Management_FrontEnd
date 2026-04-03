import apiClient from './apiClient';
import type {
  ScheduledJobRun,
  ScheduledJobConfig,
  BillGenerationJobResult,
} from '../../api-types';

// ============================================
// Scheduled Jobs Service - Azure Function Integration
// ============================================

/**
 * Get all scheduled job configurations
 */
export const getJobConfigs = async (societyId?: string): Promise<ScheduledJobConfig[]> => {
  const response = await apiClient.get<ScheduledJobConfig[]>('/api/scheduled-jobs/configs', {
    params: { societyId },
  });
  return response.data;
};

/**
 * Get a specific job configuration
 */
export const getJobConfig = async (jobConfigId: string): Promise<ScheduledJobConfig> => {
  const response = await apiClient.get<ScheduledJobConfig>(
    `/api/scheduled-jobs/configs/${jobConfigId}`
  );
  return response.data;
};

/**
 * Create a new scheduled job configuration
 */
export interface CreateJobConfigRequest {
  societyId?: string;
  jobName: string;
  jobType: string;
  cronExpression: string;
  parameters?: Record<string, any>;
  timeoutMinutes?: number;
  maxRetries?: number;
  notifyOnFailure?: boolean;
  notificationEmails?: string;
}

export const createJobConfig = async (
  data: CreateJobConfigRequest
): Promise<ScheduledJobConfig> => {
  const response = await apiClient.post<ScheduledJobConfig>(
    '/api/scheduled-jobs/configs',
    data
  );
  return response.data;
};

/**
 * Update a job configuration
 */
export const updateJobConfig = async (
  jobConfigId: string,
  data: Partial<CreateJobConfigRequest>
): Promise<ScheduledJobConfig> => {
  const response = await apiClient.put<ScheduledJobConfig>(
    `/api/scheduled-jobs/configs/${jobConfigId}`,
    data
  );
  return response.data;
};

/**
 * Enable/disable a scheduled job
 */
export const toggleJobConfig = async (
  jobConfigId: string,
  isEnabled: boolean
): Promise<ScheduledJobConfig> => {
  const response = await apiClient.patch<ScheduledJobConfig>(
    `/api/scheduled-jobs/configs/${jobConfigId}/toggle`,
    { isEnabled }
  );
  return response.data;
};

/**
 * Delete a job configuration
 */
export const deleteJobConfig = async (jobConfigId: string): Promise<void> => {
  await apiClient.delete(`/api/scheduled-jobs/configs/${jobConfigId}`);
};

/**
 * Get job execution history with filters
 */
export interface GetJobRunsParams {
  societyId?: string;
  jobType?: string;
  status?: string;
  triggerType?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface GetJobRunsResponse {
  runs: ScheduledJobRun[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
  summary: {
    totalRuns: number;
    successfulRuns: number;
    failedRuns: number;
    averageDuration: number;
  };
}

export const getJobRuns = async (
  params: GetJobRunsParams
): Promise<GetJobRunsResponse> => {
  const response = await apiClient.get<GetJobRunsResponse>('/api/scheduled-jobs/runs', {
    params,
  });
  return response.data;
};

/**
 * Get a specific job run details
 */
export const getJobRun = async (jobRunId: string): Promise<ScheduledJobRun> => {
  const response = await apiClient.get<ScheduledJobRun>(
    `/api/scheduled-jobs/runs/${jobRunId}`
  );
  return response.data;
};

/**
 * Manually trigger a scheduled job (on-demand execution)
 */
export interface TriggerJobRequest {
  jobType: 'BillGeneration' | 'LateFeeCalculation' | 'PaymentReminder' | 'Custom';
  societyId?: string;
  parameters?: Record<string, any>;
}

export interface TriggerJobResponse {
  jobRunId: string;
  status: string;
  message: string;
  estimatedCompletionTime?: string;
}

export const triggerJob = async (data: TriggerJobRequest): Promise<TriggerJobResponse> => {
  const response = await apiClient.post<TriggerJobResponse>(
    '/api/scheduled-jobs/trigger',
    data
  );
  return response.data;
};

/**
 * Manually trigger monthly bill generation
 */
export interface TriggerBillGenerationRequest {
  societyId: string;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  maintenanceSettingId?: string;
  sendNotifications?: boolean;
  generatePdf?: boolean;
}

export interface TriggerBillGenerationResponse {
  jobRunId: string;
  status: string;
  message: string;
  estimatedUnits: number;
}

export const triggerBillGeneration = async (
  data: TriggerBillGenerationRequest
): Promise<TriggerBillGenerationResponse> => {
  const response = await apiClient.post<TriggerBillGenerationResponse>(
    '/api/scheduled-jobs/bill-generation/trigger',
    data
  );
  return response.data;
};

/**
 * Get bill generation job result
 */
export const getBillGenerationResult = async (
  jobRunId: string
): Promise<BillGenerationJobResult> => {
  const response = await apiClient.get<BillGenerationJobResult>(
    `/api/scheduled-jobs/runs/${jobRunId}/result`
  );
  return response.data;
};

/**
 * Cancel a running job
 */
export const cancelJob = async (jobRunId: string): Promise<void> => {
  await apiClient.post(`/api/scheduled-jobs/runs/${jobRunId}/cancel`);
};

/**
 * Retry a failed job
 */
export const retryJob = async (jobRunId: string): Promise<TriggerJobResponse> => {
  const response = await apiClient.post<TriggerJobResponse>(
    `/api/scheduled-jobs/runs/${jobRunId}/retry`
  );
  return response.data;
};

/**
 * Get job execution logs
 */
export const getJobLogs = async (jobRunId: string): Promise<string> => {
  const response = await apiClient.get<{ logs: string }>(
    `/api/scheduled-jobs/runs/${jobRunId}/logs`
  );
  return response.data.logs;
};

/**
 * Get upcoming scheduled jobs
 */
export interface UpcomingJob {
  jobConfigId: string;
  jobName: string;
  jobType: string;
  societyId?: string;
  nextRunAt: string;
  cronExpression: string;
  isEnabled: boolean;
}

export const getUpcomingJobs = async (societyId?: string): Promise<UpcomingJob[]> => {
  const response = await apiClient.get<UpcomingJob[]>(
    '/api/scheduled-jobs/upcoming',
    { params: { societyId } }
  );
  return response.data;
};

/**
 * Get job statistics
 */
export interface JobStatistics {
  totalJobsConfigured: number;
  activeJobs: number;
  totalRunsLast30Days: number;
  successRateLast30Days: number;
  averageDurationLast30Days: number;
  nextScheduledRun?: {
    jobName: string;
    scheduledTime: string;
  };
  recentFailures: Array<{
    jobRunId: string;
    jobName: string;
    failedAt: string;
    errorMessage: string;
  }>;
}

export const getJobStatistics = async (societyId?: string): Promise<JobStatistics> => {
  const response = await apiClient.get<JobStatistics>(
    '/api/scheduled-jobs/statistics',
    { params: { societyId } }
  );
  return response.data;
};

// Export all as a single object
export const scheduledJobService = {
  getJobConfigs,
  getJobConfig,
  createJobConfig,
  updateJobConfig,
  toggleJobConfig,
  deleteJobConfig,
  getJobRuns,
  getJobRun,
  triggerJob,
  triggerBillGeneration,
  getBillGenerationResult,
  cancelJob,
  retryJob,
  getJobLogs,
  getUpcomingJobs,
  getJobStatistics,
};
