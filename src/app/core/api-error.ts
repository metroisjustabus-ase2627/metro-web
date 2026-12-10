import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error ? error.message : fallback;
  }

  if (error.status === 0)
    return 'Metro services are unreachable. Check that the backend is running.';
  if (error.status === 401)
    return 'Your session expired or the credentials are incorrect. Please sign in again.';
  if (error.status === 403) return 'Your account does not have permission to perform this action.';
  if (error.status === 409) return 'This account or request already exists.';
  if (error.status === 429) return 'Too many requests. Wait a moment and try again.';
  if (error.status >= 500) return 'Metro services could not complete the request. Try again later.';

  const body: unknown = error.error;
  if (typeof body === 'object' && body !== null) {
    const record = body as Record<string, unknown>;
    const message = record['message'] ?? record['Message'] ?? record['title'];
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}
