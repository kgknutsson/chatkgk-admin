import { useState } from 'react';
import { Button } from '@clickhouse/click-ui';
import { useQuery } from '@tanstack/react-query';
import {
  KGK_DAY_RANGES,
  KGK_HEAD_ROW,
  KGK_LOG_PAGE_SIZE,
  KGK_TABLE,
  KGK_TD,
  KGK_TH,
  KGK_TOGGLE,
} from '@/constants';
import { EmptyState, LoadingState, Pagination, SearchInput } from '@/components/shared';
import type * as t from '@/types';
import { useLocalize } from '@/hooks';
import { kgkLogsQueryOptions } from '@/server';
import { cn, errorText } from '@/utils';
import { LogDrawer } from './LogDrawer';

/**
 * Prompts sent through ChatKGK (LiteLLM spend logs). Filters apply on submit,
 * not per keystroke: every filtered search is written to the admin audit log.
 */
export function PromptsTab({ initialUser }: t.KgkPromptsTabProps) {
  const localize = useLocalize();
  const [userDraft, setUserDraft] = useState(initialUser);
  const [queryDraft, setQueryDraft] = useState('');
  const [filters, setFilters] = useState<t.KgkLogFilters>({
    user: initialUser,
    q: '',
    days: 30,
    page: 1,
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, isFetching, error } = useQuery(kgkLogsQueryOptions(filters));
  const totalPages = data ? Math.max(1, Math.ceil(data.total / KGK_LOG_PAGE_SIZE)) : 1;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto pb-6">
      <p className="m-0 text-xs text-(--cui-color-text-muted)">
        {localize('com_kgk_prompts_notice')}
      </p>
      <form
        className="flex flex-wrap items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setFilters((f) => ({ ...f, user: userDraft.trim(), q: queryDraft.trim(), page: 1 }));
        }}
      >
        <SearchInput
          value={userDraft}
          onChange={setUserDraft}
          placeholder={localize('com_kgk_filter_user')}
          ariaLabel={localize('com_kgk_filter_user')}
          className="relative min-w-48 flex-1"
        />
        <SearchInput
          value={queryDraft}
          onChange={setQueryDraft}
          placeholder={localize('com_kgk_filter_text')}
          ariaLabel={localize('com_kgk_filter_text')}
          className="relative min-w-48 flex-1"
        />
        <div className="flex gap-1" role="group" aria-label={localize('com_kgk_range')}>
          {KGK_DAY_RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={filters.days === range}
              onClick={() => setFilters((f) => ({ ...f, days: range, page: 1 }))}
              className={KGK_TOGGLE}
            >
              {localize('com_kgk_days', { count: range })}
            </button>
          ))}
        </div>
        <Button htmlType="submit" type="secondary" label={localize('com_kgk_search')} />
      </form>

      {isLoading && <LoadingState />}
      {error && (
        <p role="alert" className="m-0 text-sm text-(--cui-color-text-danger)">
          {errorText(error, localize('com_kgk_load_failed'), localize)}
        </p>
      )}

      {data && (
        <>
          <div className={cn(KGK_TABLE, isFetching && 'opacity-70')}>
            <table className="w-full table-fixed text-left text-sm">
              <thead>
                <tr className={KGK_HEAD_ROW}>
                  <th scope="col" className={cn(KGK_TH, 'w-44')}>
                    {localize('com_kgk_col_time')}
                  </th>
                  <th scope="col" className={cn(KGK_TH, 'w-56')}>
                    {localize('com_kgk_col_user')}
                  </th>
                  <th scope="col" className={cn(KGK_TH, 'w-32')}>
                    {localize('com_kgk_col_model')}
                  </th>
                  <th scope="col" className={KGK_TH}>
                    {localize('com_kgk_col_prompt')}
                  </th>
                  <th scope="col" className={cn(KGK_TH, 'w-24')}>
                    {localize('com_kgk_col_status')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setOpenId(item.id)}
                    className="cursor-pointer border-b border-(--cui-color-stroke-default) transition-colors last:border-b-0 hover:bg-(--cui-color-background-hover)"
                  >
                    <td className={cn(KGK_TD, 'text-(--cui-color-text-muted)')}>
                      {item.time ? new Date(item.time).toLocaleString() : ''}
                    </td>
                    <td className={cn(KGK_TD, 'truncate')}>{item.user}</td>
                    <td className={cn(KGK_TD, 'truncate')}>{item.model}</td>
                    <td className={KGK_TD}>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setOpenId(item.id);
                        }}
                        className="line-clamp-2 w-full cursor-pointer bg-transparent p-0 text-left text-(--cui-color-text-default)"
                      >
                        {item.prompt || localize('com_kgk_no_prompt')}
                      </button>
                    </td>
                    <td className={KGK_TD}>
                      <StatusChip status={item.status} />
                    </td>
                  </tr>
                ))}
                {data.items.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState message={localize('com_kgk_prompts_empty')} />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-(--cui-color-text-muted)">
              {localize('com_kgk_total', { count: data.total })}
            </span>
            {totalPages > 1 && (
              <Pagination
                currentPage={filters.page}
                totalPages={totalPages}
                onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
              />
            )}
          </div>
        </>
      )}

      <LogDrawer id={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}

function StatusChip({ status }: t.KgkStatusChipProps) {
  const localize = useLocalize();
  const failed = status === 'failure';
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2 py-0.5 text-xs font-medium',
        failed
          ? 'bg-(--cui-color-background-secondary) text-(--cui-color-accent-danger)'
          : 'bg-(--cui-color-background-secondary) text-(--cui-color-accent-success)',
      )}
    >
      {localize(failed ? 'com_kgk_status_failure' : 'com_kgk_status_success')}
    </span>
  );
}
