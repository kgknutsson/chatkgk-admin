import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  KGK_DAY_RANGES,
  KGK_HEAD_ROW,
  KGK_ROW,
  KGK_TABLE,
  KGK_TD,
  KGK_TH,
  KGK_TOGGLE,
} from '@/constants';
import { EmptyState, LoadingState } from '@/components/shared';
import type * as t from '@/types';
import { useLocalize } from '@/hooks';
import { kgkUsageQueryOptions } from '@/server';
import { errorText } from '@/utils';

/** Requests, tokens and cost per user and model, from LiteLLM's spend logs. */
export function UsageTab({ onShowUser }: t.KgkUsageTabProps) {
  const localize = useLocalize();
  const [days, setDays] = useState<number>(30);
  const { data, isLoading, error } = useQuery(kgkUsageQueryOptions(days));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto pb-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1" role="group" aria-label={localize('com_kgk_range')}>
          {KGK_DAY_RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={days === range}
              onClick={() => setDays(range)}
              className={KGK_TOGGLE}
            >
              {localize('com_kgk_days', { count: range })}
            </button>
          ))}
        </div>
        {data && (
          <span className="text-xs text-(--cui-color-text-muted)">
            {localize('com_kgk_usage_summary', {
              users: data.users.length,
              requests: data.users.reduce((sum, u) => sum + u.requests, 0).toLocaleString(),
            })}
          </span>
        )}
      </div>

      {isLoading && <LoadingState />}
      {error && (
        <p role="alert" className="m-0 text-sm text-(--cui-color-text-danger)">
          {errorText(error, localize('com_kgk_load_failed'), localize)}
        </p>
      )}

      {data && (
        <>
          <section aria-label={localize('com_kgk_usage_users')}>
            <h2 className="mb-2 text-sm font-semibold text-(--cui-color-text-default)">
              {localize('com_kgk_usage_users')}
            </h2>
            <div className={KGK_TABLE}>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className={KGK_HEAD_ROW}>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_user')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_requests')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_failures')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_tokens')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_cost')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_last_active')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.user} className={KGK_ROW}>
                      <td className={KGK_TD}>
                        {onShowUser ? (
                          <button
                            type="button"
                            onClick={() => onShowUser(u.user)}
                            title={localize('com_kgk_show_prompts')}
                            className="cursor-pointer bg-transparent p-0 text-left text-(--cui-color-text-default) underline-offset-2 hover:underline"
                          >
                            {u.user}
                          </button>
                        ) : (
                          u.user
                        )}
                      </td>
                      <td className={KGK_TD}>{u.requests.toLocaleString()}</td>
                      <td className={KGK_TD}>{u.failures.toLocaleString()}</td>
                      <td className={KGK_TD}>{u.tokens.toLocaleString()}</td>
                      <td className={KGK_TD}>${u.spend.toFixed(2)}</td>
                      <td className={`${KGK_TD} text-(--cui-color-text-muted)`}>
                        {u.lastActive ? new Date(u.lastActive).toLocaleString() : ''}
                      </td>
                    </tr>
                  ))}
                  {data.users.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <EmptyState message={localize('com_kgk_usage_empty')} />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label={localize('com_kgk_usage_models')}>
            <h2 className="mb-2 text-sm font-semibold text-(--cui-color-text-default)">
              {localize('com_kgk_usage_models')}
            </h2>
            <div className={KGK_TABLE}>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className={KGK_HEAD_ROW}>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_model')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_requests')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_tokens')}
                    </th>
                    <th scope="col" className={KGK_TH}>
                      {localize('com_kgk_col_cost')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.models.map((m) => (
                    <tr key={m.model} className={KGK_ROW}>
                      <td className={KGK_TD}>{m.model}</td>
                      <td className={KGK_TD}>{m.requests.toLocaleString()}</td>
                      <td className={KGK_TD}>{m.tokens.toLocaleString()}</td>
                      <td className={KGK_TD}>${m.spend.toFixed(2)}</td>
                    </tr>
                  ))}
                  {data.models.length === 0 && (
                    <tr>
                      <td colSpan={4}>
                        <EmptyState message={localize('com_kgk_usage_empty')} />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
