import type { AxiosError } from 'axios';
import { toast } from 'react-toastify';

interface ApiErrorData {
  success?: boolean;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

export function handleApiError(error: unknown): void {
  const axiosError = error as AxiosError<ApiErrorData>;
  const status = axiosError?.response?.status;
  const data = axiosError?.response?.data;

  switch (status) {
    case 400:
    case 422:
      if (data?.errors?.length) {
        data.errors.forEach((err) => {
          toast.error(`${err.field}: ${err.message}`);
        });
      } else {
        toast.error(data?.message || 'Invalid request');
      }
      break;

    case 401:
      // Handled by axios interceptor
      break;

    case 403:
      toast.error('You do not have permission to perform this action');
      break;

    case 404:
      toast.error('Resource not found');
      break;

    case 429:
      toast.error('Too many requests. Please try again later.');
      break;

    case 500:
      toast.error('Server error. Please try again later.');
      break;

    default:
      toast.error(data?.message || 'An unexpected error occurred');
  }
}
