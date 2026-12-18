import { useQuery } from '@tanstack/react-query';
import { KGK_HEAD_ROW, KGK_ROW, KGK_TABLE, KGK_TD, KGK_TH } from '@/constants';
import { EmptyState, LoadingState } from '@/components/shared';
import { useLocalize } from '@/hooks';
import { kgkAuditQueryOptions } from '@/server';
import { cn, errorText } from '@/utils';

/** Who looked at prompt logs, decided tool requests or offboarded users (kgk_admin_audit). */
export function AuditTab() {
  const localize = useLocalize();
  const { data, isLoading, error } = useQuery(kgkAuditQueryOptions);

  const actionLabel = (action: string) => {
    const key = `com_kgk_audit_${action.replace(/\./g, '_')}`;
    const label = localize(key);
    return label === key ? action : label;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto pb-6">
      <p className="m-0 text-xs text-(--cui-color-text-muted)">
        {localize('com_kgk_audit_notice')}
      </p>
      {isLoading && <LoadingState />}
      {error && (
        <p role="alert" className="m-0 text-sm text-(--cui-color-text-danger)">
          {errorText(error, localize('com_kgk_load_failed'), localize)}
        </p>
      )}
      {data && (
        <div className={KGK_TABLE}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className={KGK_HEAD_ROW}>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_time')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_admin')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_action')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_target')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_details')}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((entry) => (
                <tr key={entry.id} className={KGK_ROW}>
                  <td className={cn(KGK_TD, 'whitespace-nowrap text-(--cui-color-text-muted)')}>
                    {new Date(entry.at).toLocaleString()}
                  </td>
                  <td className={KGK_TD}>{entry.actor}</td>
                  <td className={KGK_TD}>{actionLabel(entry.action)}</td>
                  <td className={KGK_TD}>{entry.target}</td>
                  <td className={cn(KGK_TD, 'font-mono text-xs text-(--cui-color-text-muted)')}>
                    {entry.details && Object.keys(entry.details).length > 0
                      ? Object.entries(entry.details)
                          .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
                          .join(' · ')
                      : ''}
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <EmptyState message={localize('com_kgk_audit_empty')} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
