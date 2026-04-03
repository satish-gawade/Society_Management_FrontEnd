import type { OfflineQueueItem } from '../../api-types';

// ============================================
// Offline Queue Manager for Visitor Operations
// ============================================

const QUEUE_STORAGE_KEY = 'visitor_offline_queue';
const MAX_RETRY_COUNT = 3;

/**
 * Save queue to localStorage
 */
const saveQueue = (queue: OfflineQueueItem[]): void => {
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error('Failed to save offline queue:', error);
  }
};

/**
 * Load queue from localStorage
 */
export const loadQueue = (): OfflineQueueItem[] => {
  try {
    const stored = localStorage.getItem(QUEUE_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load offline queue:', error);
    return [];
  }
};

/**
 * Add item to offline queue
 */
export const addToQueue = (item: Omit<OfflineQueueItem, 'queueId' | 'retryCount' | 'status'>): string => {
  const queue = loadQueue();
  const queueId = `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const newItem: OfflineQueueItem = {
    ...item,
    queueId,
    retryCount: 0,
    status: 'PENDING',
  };

  queue.push(newItem);
  saveQueue(queue);
  
  return queueId;
};

/**
 * Remove item from queue
 */
export const removeFromQueue = (queueId: string): void => {
  const queue = loadQueue();
  const filtered = queue.filter((item) => item.queueId !== queueId);
  saveQueue(filtered);
};

/**
 * Update queue item status
 */
export const updateQueueItem = (
  queueId: string,
  updates: Partial<OfflineQueueItem>
): void => {
  const queue = loadQueue();
  const index = queue.findIndex((item) => item.queueId === queueId);
  
  if (index !== -1) {
    queue[index] = { ...queue[index], ...updates };
    saveQueue(queue);
  }
};

/**
 * Get pending queue items
 */
export const getPendingItems = (): OfflineQueueItem[] => {
  const queue = loadQueue();
  return queue.filter((item) => item.status === 'PENDING' || item.status === 'FAILED');
};

/**
 * Mark item as syncing
 */
export const markAsSyncing = (queueId: string): void => {
  updateQueueItem(queueId, { status: 'SYNCING' });
};

/**
 * Mark item as completed
 */
export const markAsCompleted = (queueId: string): void => {
  updateQueueItem(queueId, { status: 'COMPLETED' });
  // Remove completed items after a delay
  setTimeout(() => removeFromQueue(queueId), 5000);
};

/**
 * Mark item as failed
 */
export const markAsFailed = (queueId: string, errorMessage: string): void => {
  const queue = loadQueue();
  const item = queue.find((i) => i.queueId === queueId);
  
  if (item) {
    const newRetryCount = item.retryCount + 1;
    
    if (newRetryCount >= MAX_RETRY_COUNT) {
      updateQueueItem(queueId, {
        status: 'FAILED',
        retryCount: newRetryCount,
        errorMessage: `Max retries exceeded: ${errorMessage}`,
      });
    } else {
      updateQueueItem(queueId, {
        status: 'PENDING',
        retryCount: newRetryCount,
        errorMessage,
      });
    }
  }
};

/**
 * Clear all completed items
 */
export const clearCompleted = (): void => {
  const queue = loadQueue();
  const filtered = queue.filter((item) => item.status !== 'COMPLETED');
  saveQueue(filtered);
};

/**
 * Clear entire queue
 */
export const clearQueue = (): void => {
  localStorage.removeItem(QUEUE_STORAGE_KEY);
};

/**
 * Get queue statistics
 */
export const getQueueStats = () => {
  const queue = loadQueue();
  return {
    total: queue.length,
    pending: queue.filter((i) => i.status === 'PENDING').length,
    syncing: queue.filter((i) => i.status === 'SYNCING').length,
    failed: queue.filter((i) => i.status === 'FAILED').length,
    completed: queue.filter((i) => i.status === 'COMPLETED').length,
  };
};

/**
 * Check if online
 */
export const isOnline = (): boolean => {
  return navigator.onLine;
};

/**
 * Listen for online/offline events
 */
export const setupNetworkListeners = (
  onOnline: () => void,
  onOffline: () => void
): (() => void) => {
  const handleOnline = () => {
    console.log('Network: Online');
    onOnline();
  };

  const handleOffline = () => {
    console.log('Network: Offline');
    onOffline();
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};

export const offlineQueueManager = {
  addToQueue,
  removeFromQueue,
  updateQueueItem,
  getPendingItems,
  loadQueue,
  markAsSyncing,
  markAsCompleted,
  markAsFailed,
  clearCompleted,
  clearQueue,
  getQueueStats,
  isOnline,
  setupNetworkListeners,
};
