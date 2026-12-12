import type { ApiErrorBody } from '../types';
import { auth } from './firebase';

const ENV_API_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() ||
  'http://127.0.0.1:8000'
).replace(/\/$/, '');

function candidateBaseUrls(primary: string): string[] {
  if (primary.includes('://localhost:')) {
    return [primary, primary.replace('://localhost:', '://127.0.0.1:')];
  }
  if (primary.includes('://127.0.0.1:')) {
    return [primary, primary.replace('://127.0.0.1:', '://localhost:')];
  }
  return [primary];
}

const API_BASES = candidateBaseUrls(ENV_API_URL);

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) return false;
  const err = (value as { error: unknown }).error;
  return (
    typeof err === 'object' &&
    err !== null &&
    typeof (err as { code?: unknown }).code === 'string' &&
    typeof (err as { message?: unknown }).message === 'string'
  );
}

/**
 * Attaches an Authorization Bearer token when a Firebase user is signed in,
 * or returns empty headers for guest requests.
 */
async function optionalAuthHeaders(): Promise<Record<string, string>> {
  const user = auth?.currentUser;
  if (!user) {
    return {};
  }
  try {
    return { Authorization: `Bearer ${await user.getIdToken()}` };
  } catch {
    return {};
  }
}

async function sendWithFallback(path: string, init: RequestInit): Promise<Response> {
  let lastError: unknown = null;
  for (const base of API_BASES) {
    try {
      return await fetch(`${base}${path}`, init);
    } catch (err) {
      lastError = err;
    }
  }
  throw new ApiRequestError(
    0,
    'network_error',
    lastError instanceof Error && lastError.name === 'AbortError'
      ? 'The request timed out. Please try again.'
      : 'We could not reach the Plantify server. Please make sure the API is running on port 8000 and try again.',
  );
}

async function sendGuestResilient(
  path: string,
  buildInit: (authHdrs: Record<string, string>) => RequestInit,
): Promise<Response> {
  const authHdrs = await optionalAuthHeaders();
  const response = await sendWithFallback(path, buildInit(authHdrs));
  // If a cached ID token expired while calling a guest-capable endpoint, retry once as guest.
  if (response.status === 401 && 'Authorization' in authHdrs) {
    return sendWithFallback(path, buildInit({}));
  }
  return response;
}

async function parse<T>(response: Response): Promise<T> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    if (isApiErrorBody(body)) {
      throw new ApiRequestError(response.status, body.error.code, body.error.message);
    }
    throw new ApiRequestError(
      response.status,
      'unknown_error',
      'Something went wrong. Please try again.',
    );
  }
  return body as T;
}

export async function apiPostJson<T>(path: string, payload: unknown): Promise<T> {
  const serialized = JSON.stringify(payload);
  const response = await sendGuestResilient(path, (authHdrs) => ({
    method: 'POST',
    headers: { ...authHdrs, 'Content-Type': 'application/json' },
    body: serialized,
  }));
  return parse<T>(response);
}

export async function apiPostForm<T>(path: string, form: FormData): Promise<T> {
  const response = await sendGuestResilient(path, (authHdrs) => ({
    method: 'POST',
    headers: authHdrs,
    body: form,
  }));
  return parse<T>(response);
}

export async function apiGetBlob(path: string): Promise<Blob> {
  const response = await sendGuestResilient(path, (authHdrs) => ({
    headers: authHdrs,
  }));
  if (!response.ok) {
    throw new ApiRequestError(response.status, 'unknown_error', 'We could not load that image.');
  }
  return response.blob();
}
