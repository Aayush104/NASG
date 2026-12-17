export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

export function success<T>(data: T, message = 'Operation completed successfully.'): ApiEnvelope<T> {
  return { success: true, message, data };
}

export function successMessage(message = 'Operation completed successfully.'): ApiEnvelope<never> {
  return { success: true, message };
}

export function failure(message: string, errors?: string[]): ApiEnvelope<never> {
  return { success: false, message, ...(errors?.length ? { errors } : {}) };
}
