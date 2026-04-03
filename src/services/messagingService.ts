import apiClient from './apiClient';
import type {
  Message,
  MessageTemplate,
  MessageRecipient,
  MessageAnalytics,
  CreateMessageRequest,
  GetMessagesParams,
  GetMessagesResponse,
  AudiencePreview,
  SendMessageRequest,
  AcknowledgeMessageRequest,
  GetMyMessagesParams,
  GetMyMessagesResponse,
  MyMessage,
  MarkAsReadRequest,
} from '../../api-types';

// ============================================
// Messaging Service - Targeted Communications
// ============================================

/**
 * Get all messages with filters and pagination
 */
export const getMessages = async (params: GetMessagesParams): Promise<GetMessagesResponse> => {
  const response = await apiClient.get<GetMessagesResponse>('/api/messages', { params });
  return response.data;
};

/**
 * Get a single message by ID
 */
export const getMessageById = async (messageId: string): Promise<Message> => {
  const response = await apiClient.get<Message>(`/api/messages/${messageId}`);
  return response.data;
};

/**
 * Create a new message (draft)
 */
export const createMessage = async (data: CreateMessageRequest): Promise<Message> => {
  const response = await apiClient.post<Message>('/api/messages', data);
  return response.data;
};

/**
 * Update a draft message
 */
export const updateMessage = async (
  messageId: string,
  data: Partial<CreateMessageRequest>
): Promise<Message> => {
  const response = await apiClient.put<Message>(`/api/messages/${messageId}`, data);
  return response.data;
};

/**
 * Delete a draft message
 */
export const deleteMessage = async (messageId: string): Promise<void> => {
  await apiClient.delete(`/api/messages/${messageId}`);
};

/**
 * Preview audience based on targeting criteria
 */
export interface AudiencePreviewRequest {
  targetType: string;
  targetBuildingIds?: string[];
  targetWingIds?: string[];
  targetUnitIds?: string[];
  targetUserIds?: string[];
}

export const previewAudience = async (data: AudiencePreviewRequest): Promise<AudiencePreview> => {
  const response = await apiClient.post<AudiencePreview>('/api/messages/audience/preview', data);
  return response.data;
};

/**
 * Send or schedule a message
 */
export const sendMessage = async (data: SendMessageRequest): Promise<Message> => {
  const response = await apiClient.post<Message>(`/api/messages/${data.messageId}/send`, {
    sendNow: data.sendNow,
    scheduledAt: data.scheduledAt,
  });
  return response.data;
};

/**
 * Cancel a scheduled message
 */
export const cancelScheduledMessage = async (messageId: string): Promise<Message> => {
  const response = await apiClient.post<Message>(`/api/messages/${messageId}/cancel`);
  return response.data;
};

/**
 * Get message analytics and delivery stats
 */
export const getMessageAnalytics = async (messageId: string): Promise<MessageAnalytics> => {
  const response = await apiClient.get<MessageAnalytics>(
    `/api/messages/${messageId}/analytics`
  );
  return response.data;
};

/**
 * Get recipients for a message
 */
export interface GetRecipientsParams {
  status?: string; // filter by delivery status
  acknowledged?: boolean;
  page?: number;
  limit?: number;
}

export interface GetRecipientsResponse {
  recipients: MessageRecipient[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
  };
}

export const getMessageRecipients = async (
  messageId: string,
  params?: GetRecipientsParams
): Promise<GetRecipientsResponse> => {
  const response = await apiClient.get<GetRecipientsResponse>(
    `/api/messages/${messageId}/recipients`,
    { params }
  );
  return response.data;
};

/**
 * Acknowledge a message (resident action)
 */
export const acknowledgeMessage = async (data: AcknowledgeMessageRequest): Promise<void> => {
  await apiClient.post(`/api/messages/${data.messageId}/acknowledge`, {
    note: data.note,
  });
};

/**
 * Upload attachment to message
 */
export const uploadAttachment = async (
  messageId: string,
  file: File
): Promise<{ attachmentId: string; fileUrl: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<{ attachmentId: string; fileUrl: string }>(
    `/api/messages/${messageId}/attachments`,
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
 * Delete attachment from message
 */
export const deleteAttachment = async (
  messageId: string,
  attachmentId: string
): Promise<void> => {
  await apiClient.delete(`/api/messages/${messageId}/attachments/${attachmentId}`);
};

// ============================================
// MESSAGE TEMPLATES
// ============================================

/**
 * Get all message templates
 */
export const getTemplates = async (): Promise<MessageTemplate[]> => {
  const response = await apiClient.get<MessageTemplate[]>('/api/messages/templates');
  return response.data;
};

/**
 * Get a single template by ID
 */
export const getTemplateById = async (templateId: string): Promise<MessageTemplate> => {
  const response = await apiClient.get<MessageTemplate>(`/api/messages/templates/${templateId}`);
  return response.data;
};

/**
 * Create a new template
 */
export interface CreateTemplateRequest {
  name: string;
  category: string;
  subject: string;
  content: string;
  variables: string[];
}

export const createTemplate = async (data: CreateTemplateRequest): Promise<MessageTemplate> => {
  const response = await apiClient.post<MessageTemplate>('/api/messages/templates', data);
  return response.data;
};

/**
 * Update a template
 */
export const updateTemplate = async (
  templateId: string,
  data: Partial<CreateTemplateRequest>
): Promise<MessageTemplate> => {
  const response = await apiClient.put<MessageTemplate>(
    `/api/messages/templates/${templateId}`,
    data
  );
  return response.data;
};

/**
 * Delete a template
 */
export const deleteTemplate = async (templateId: string): Promise<void> => {
  await apiClient.delete(`/api/messages/templates/${templateId}`);
};

/**
 * Apply template to message content
 */
export interface ApplyTemplateRequest {
  templateId: string;
  variables: Record<string, string>;
}

export interface ApplyTemplateResponse {
  subject: string;
  content: string;
}

export const applyTemplate = async (
  data: ApplyTemplateRequest
): Promise<ApplyTemplateResponse> => {
  const response = await apiClient.post<ApplyTemplateResponse>(
    '/api/messages/templates/apply',
    data
  );
  return response.data;
};

/**
 * ========================================
 * RESIDENT INBOX
 * ========================================
 */

/**
 * Get messages for the current user (resident inbox)
 */
export const getMyMessages = async (params: GetMyMessagesParams = {}): Promise<GetMyMessagesResponse> => {
  const response = await apiClient.get<GetMyMessagesResponse>('/api/messages/my-messages', { params });
  return response.data;
};

/**
 * Get a single message detail for current user
 */
export const getMyMessageById = async (messageId: string): Promise<MyMessage> => {
  const response = await apiClient.get<MyMessage>(`/api/messages/my-messages/${messageId}`);
  return response.data;
};

/**
 * Mark a message as read
 */
export const markMessageAsRead = async (data: MarkAsReadRequest): Promise<void> => {
  await apiClient.post('/api/messages/mark-read', data);
};

/**
 * Get unread message count for current user
 */
export const getUnreadCount = async (): Promise<{ unreadCount: number; unacknowledgedCount: number }> => {
  const response = await apiClient.get<{ unreadCount: number; unacknowledgedCount: number }>(
    '/api/messages/unread-count'
  );
  return response.data;
};

// Export all as a single object
export const messagingService = {
  getMessages,
  getMessageById,
  createMessage,
  updateMessage,
  deleteMessage,
  previewAudience,
  sendMessage,
  cancelScheduledMessage,
  getMessageAnalytics,
  getMessageRecipients,
  acknowledgeMessage,
  uploadAttachment,
  deleteAttachment,
  getTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  applyTemplate,
  // Resident Inbox
  getMyMessages,
  getMyMessageById,
  markMessageAsRead,
  getUnreadCount,
};
