import { isAxiosError } from 'axios';

interface ApiErrorPayload {
  message?: string;
}

export const getErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError<ApiErrorPayload>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
};
