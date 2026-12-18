/**
 * KGK additions: server functions for the ChatKGK pages (usage, prompt logs,
 * tool requests, offboarding, admin-access audit). They call the kgk-admin-api
 * sidecar, which holds the LiteLLM database access and audits every read.
 */

import { z } from 'zod';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { createServerFn } from '@tanstack/react-start';
import type * as t from '@/types';
import { extractApiError } from './utils/api';
import { kgkFetch } from './utils/kgk';
import { KGK_LOG_PAGE_SIZE } from '@/constants';

async function kgkJson<T>(path: string, fallback: string, init?: RequestInit): Promise<T> {
  const response = await kgkFetch(path, init);
  if (!response.ok) await extractApiError(response, fallback);
  return (await response.json()) as T;
}

const days = z.number().int().min(1).max(365);

export const getKgkUsageFn = createServerFn({ method: 'GET' })
  .validator(z.object({ days }))
  .handler(({ data }) =>
    kgkJson<t.KgkUsage>(`/v1/usage?days=${data.days}`, 'Failed to load usage'),
  );

export const kgkUsageQueryOptions = (range: number) =>
  queryOptions({
    queryKey: ['kgk', 'usage', range],
    queryFn: () => getKgkUsageFn({ data: { days: range } }),
    staleTime: 30_000,
  });

export const getKgkLogsFn = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      user: z.string().max(200),
      q: z.string().max(200),
      days,
      page: z.number().int().min(1),
    }),
  )
  .handler(({ data }) => {
    const params = new URLSearchParams({
      days: String(data.days),
      limit: String(KGK_LOG_PAGE_SIZE),
      offset: String((data.page - 1) * KGK_LOG_PAGE_SIZE),
    });
    if (data.user) params.set('user', data.user);
    if (data.q) params.set('q', data.q);
    return kgkJson<t.KgkLogPage>(`/v1/logs?${params}`, 'Failed to load prompt logs');
  });

export const kgkLogsQueryOptions = (filters: t.KgkLogFilters) =>
  queryOptions({
    queryKey: ['kgk', 'logs', filters],
    queryFn: () => getKgkLogsFn({ data: filters }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });

export const getKgkLogFn = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string().min(1).max(200) }))
  .handler(({ data }) =>
    kgkJson<t.KgkLogDetail>(
      `/v1/logs/${encodeURIComponent(data.id)}`,
      'Failed to load the log entry',
    ),
  );

export const kgkLogQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ['kgk', 'log', id],
    queryFn: () => getKgkLogFn({ data: { id } }),
    staleTime: 60_000,
  });

const requestStatus = z.enum(['pending', 'approved', 'denied', 'all']);

export const getKgkToolRequestsFn = createServerFn({ method: 'GET' })
  .validator(z.object({ status: requestStatus }))
  .handler(({ data }) =>
    kgkJson<{ items: t.KgkToolRequest[] }>(
      `/v1/tool-requests?status=${data.status}`,
      'Failed to load tool requests',
    ).then((r) => r.items),
  );

export const kgkToolRequestsQueryOptions = (status: t.KgkRequestStatus) =>
  queryOptions({
    queryKey: ['kgk', 'toolRequests', status],
    queryFn: () => getKgkToolRequestsFn({ data: { status } }),
    staleTime: 15_000,
  });

export const decideKgkToolRequestFn = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.string().regex(/^[0-9a-f]{24}$/),
      decision: z.enum(['approve', 'deny']),
      note: z.string().max(500),
    }),
  )
  .handler(({ data }) =>
    kgkJson<{ ok: boolean; status: string }>(
      `/v1/tool-requests/${data.id}/${data.decision}`,
      'Failed to update the request',
      { method: 'POST', body: JSON.stringify({ note: data.note }) },
    ),
  );

/**
 * Offboards a user: LibreChat's full erasure (conversations, files, memories,
 * agents, group memberships, ...) plus their prompt logs, usage rows and tool
 * requests.
 */
export const offboardKgkUserFn = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string().email(), userId: z.string().regex(/^[0-9a-f]{24}$/) }))
  .handler(({ data }) =>
    kgkJson<t.KgkOffboardResult>('/v1/offboard', 'Failed to offboard the user', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  );

export const getKgkAuditFn = createServerFn({ method: 'GET' }).handler(() =>
  kgkJson<{ items: t.KgkAuditEntry[] }>('/v1/audit?limit=500', 'Failed to load the audit log').then(
    (r) => r.items,
  ),
);

export const kgkAuditQueryOptions = queryOptions({
  queryKey: ['kgk', 'audit'],
  queryFn: () => getKgkAuditFn(),
  staleTime: 15_000,
});
