import { useState } from 'react';
import { Button, Dialog } from '@clickhouse/click-ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  KGK_HEAD_ROW,
  KGK_ROW,
  KGK_TABLE,
  KGK_TD,
  KGK_TH,
  KGK_TOGGLE,
  SystemCapabilities,
} from '@/constants';
import { BusyButton, EmptyState, LoadingState } from '@/components/shared';
import type * as t from '@/types';
import { useCapabilities, useLocalize } from '@/hooks';
import { decideKgkToolRequestFn, kgkToolRequestsQueryOptions } from '@/server';
import { cn, errorText, notifySuccess } from '@/utils';

const STATUSES: t.KgkRequestStatus[] = ['pending', 'approved', 'denied', 'all'];

/**
 * Tool access requests users send from ChatKGK ("request access" on an
 * admin-controlled MCP tool). Approving adds the user to the tool's group.
 */
export function RequestsPage() {
  const localize = useLocalize();
  const queryClient = useQueryClient();
  const { hasCapability } = useCapabilities();
  const canDecide = hasCapability(SystemCapabilities.MANAGE_GROUPS);
  const [status, setStatus] = useState<t.KgkRequestStatus>('pending');
  const [target, setTarget] = useState<t.KgkDecisionTarget | null>(null);
  const [note, setNote] = useState('');
  const { data, isLoading, error } = useQuery(kgkToolRequestsQueryOptions(status));

  const decide = useMutation({
    mutationFn: (vars: t.KgkDecisionTarget & { note: string }) =>
      decideKgkToolRequestFn({
        data: { id: vars.request.id, decision: vars.decision, note: vars.note },
      }),
    onSuccess: (_result, vars) => {
      notifySuccess(
        localize(
          vars.decision === 'approve' ? 'com_kgk_req_approved_toast' : 'com_kgk_req_denied_toast',
          {
            tool: vars.request.tool,
            user: vars.request.userEmail ?? vars.request.userName ?? '',
          },
        ),
      );
      setTarget(null);
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['kgk', 'toolRequests'] });
    },
  });

  const open = (request: t.KgkToolRequest, decision: t.KgkDecision) => {
    decide.reset();
    setNote('');
    setTarget({ request, decision });
  };

  const close = () => {
    if (decide.isPending) return;
    setTarget(null);
  };

  return (
    <div
      role="region"
      aria-label={localize('com_kgk_requests_title')}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto px-4 pt-3 pb-6"
    >
      <p className="m-0 text-sm text-(--cui-color-text-muted)">
        {localize('com_kgk_requests_intro')}
      </p>
      <div className="flex gap-1" role="group" aria-label={localize('com_kgk_col_status')}>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={status === s}
            onClick={() => setStatus(s)}
            className={KGK_TOGGLE}
          >
            {localize(`com_kgk_req_status_${s}`)}
          </button>
        ))}
      </div>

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
                  {localize('com_kgk_col_requested')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_user')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_tool')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_reason')}
                </th>
                <th scope="col" className={KGK_TH}>
                  {localize('com_kgk_col_status')}
                </th>
                {canDecide && (
                  <th scope="col" className={KGK_TH}>
                    <span className="sr-only">{localize('com_kgk_col_actions')}</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((request) => (
                <tr key={request.id} className={KGK_ROW}>
                  <td className={cn(KGK_TD, 'whitespace-nowrap text-(--cui-color-text-muted)')}>
                    {new Date(request.createdAt).toLocaleString()}
                  </td>
                  <td className={KGK_TD}>
                    <div className="flex flex-col">
                      <span>{request.userName ?? request.userEmail}</span>
                      {request.userName && request.userEmail && (
                        <span className="text-xs text-(--cui-color-text-muted)">
                          {request.userEmail}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={cn(KGK_TD, 'font-medium')}>{request.tool}</td>
                  <td className={cn(KGK_TD, 'max-w-80 whitespace-pre-wrap')}>{request.reason}</td>
                  <td className={KGK_TD}>
                    <div className="flex flex-col">
                      <span>{localize(`com_kgk_req_status_${request.status}`)}</span>
                      {request.decidedBy && (
                        <span className="text-xs text-(--cui-color-text-muted)">
                          {localize('com_kgk_req_decided_by', { admin: request.decidedBy })}
                        </span>
                      )}
                      {request.note && (
                        <span className="text-xs text-(--cui-color-text-muted)">
                          {request.note}
                        </span>
                      )}
                    </div>
                  </td>
                  {canDecide && (
                    <td className={cn(KGK_TD, 'whitespace-nowrap')}>
                      {request.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <Button
                            htmlType="button"
                            type="primary"
                            label={localize('com_kgk_req_approve')}
                            onClick={() => open(request, 'approve')}
                          />
                          <Button
                            htmlType="button"
                            type="secondary"
                            label={localize('com_kgk_req_deny')}
                            onClick={() => open(request, 'deny')}
                          />
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={canDecide ? 6 : 5}>
                    <EmptyState message={localize('com_kgk_requests_empty')} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={!!target}
        onOpenChange={(isOpen) => {
          if (!isOpen) close();
        }}
      >
        {target && (
          <Dialog.Content
            title={localize(
              target.decision === 'approve'
                ? 'com_kgk_req_approve_title'
                : 'com_kgk_req_deny_title',
            )}
            description={localize(
              target.decision === 'approve' ? 'com_kgk_req_approve_desc' : 'com_kgk_req_deny_desc',
              {
                tool: target.request.tool,
                user: target.request.userEmail ?? target.request.userName ?? '',
              },
            )}
            showClose
            className="modal-frost"
          >
            <form
              className="flex flex-col gap-4 pt-4"
              onSubmit={(event) => {
                event.preventDefault();
                decide.mutate({ ...target, note: note.trim() });
              }}
            >
              <label className="flex flex-col gap-1 text-sm text-(--cui-color-text-default)">
                {localize('com_kgk_req_note')}
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={500}
                  rows={3}
                  className="config-input w-full resize-y"
                />
              </label>
              {decide.error && (
                <p role="alert" className="m-0 text-sm text-(--cui-color-text-danger)">
                  {errorText(decide.error, localize('com_kgk_req_failed'), localize)}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  htmlType="button"
                  type="secondary"
                  label={localize('com_ui_cancel')}
                  onClick={close}
                />
                <BusyButton
                  htmlType="submit"
                  type={target.decision === 'approve' ? 'primary' : 'danger'}
                  label={localize(
                    target.decision === 'approve' ? 'com_kgk_req_approve' : 'com_kgk_req_deny',
                  )}
                  busy={decide.isPending}
                />
              </div>
            </form>
          </Dialog.Content>
        )}
      </Dialog>
    </div>
  );
}
