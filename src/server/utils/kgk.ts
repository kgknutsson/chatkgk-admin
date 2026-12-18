import { createServerOnlyFn } from '@tanstack/react-start';
import { ensureFreshBearer, refreshOn401 } from './refresh';

/** Skew window: refresh proactively when the bearer is within this of expiry (as `apiFetch`). */
const PROACTIVE_REFRESH_SKEW_MS = 30_000;

function kgkApiUrl(): string {
  const url = process.env.KGK_ADMIN_API_URL;
  if (!url) throw new Error('KGK_ADMIN_API_URL is not configured');
  return url.replace(/\/+$/, '');
}

/**
 * Calls the KGK admin API sidecar (prompt logs, tool requests, offboarding).
 * It needs both the panel's shared key and the admin's own LibreChat bearer:
 * the sidecar re-checks the admin's capabilities with LibreChat on every call.
 */
export const kgkFetch = createServerOnlyFn(
  async (path: string, init?: RequestInit): Promise<Response> => {
    const token = await ensureFreshBearer(PROACTIVE_REFRESH_SKEW_MS);
    if (!token) throw new Error('OPENID_SESSION_ENDED');
    const url = `${kgkApiUrl()}${path}`;
    const buildInit = (bearer: string): RequestInit => ({
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
        Authorization: `Bearer ${bearer}`,
        'X-KGK-Admin-Key': process.env.KGK_ADMIN_API_KEY ?? '',
      },
    });
    const response = await fetch(url, buildInit(token));
    if (response.status !== 401) return response;
    return fetch(url, buildInit(await refreshOn401()));
  },
);
