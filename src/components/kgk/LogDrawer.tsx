import * as Dialog from '@radix-ui/react-dialog';
import { useQuery } from '@tanstack/react-query';
import { CloseButton, LoadingState } from '@/components/shared';
import type * as t from '@/types';
import { useLocalize } from '@/hooks';
import { kgkLogQueryOptions } from '@/server';
import { cn, errorText } from '@/utils';

/** One logged request: the whole conversation sent to the model and its reply. Opening it is audited. */
export function LogDrawer({ id, onClose }: t.KgkLogDrawerProps) {
  const localize = useLocalize();
  const { data, isLoading, error } = useQuery({
    ...kgkLogQueryOptions(id ?? ''),
    enabled: !!id,
  });

  return (
    <Dialog.Root
      open={!!id}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-black/30 backdrop-blur-[1px] data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Dialog.Content className="fixed top-0 right-0 z-(--z-overlay) flex h-full w-full flex-col border-l border-(--cui-color-stroke-default) bg-(--cui-color-background-panel) shadow-xl will-change-transform data-[state=closed]:animate-drawer-out data-[state=open]:animate-drawer-in sm:w-[min(48rem,calc(100vw-3rem))]">
          <header className="flex items-start justify-between gap-3 border-b border-(--cui-color-stroke-default) px-4 py-3">
            <div className="flex min-w-0 flex-col gap-1">
              <Dialog.Title className="m-0 truncate text-base font-semibold text-(--cui-color-text-default)">
                {data?.user ?? localize('com_kgk_log_title')}
              </Dialog.Title>
              <Dialog.Description className="m-0 text-xs text-(--cui-color-text-muted)">
                {data
                  ? localize('com_kgk_log_meta', {
                      time: data.time ? new Date(data.time).toLocaleString() : '',
                      model: data.model ?? '',
                      tokens: (data.tokens ?? 0).toLocaleString(),
                      seconds: ((data.durationMs ?? 0) / 1000).toFixed(1),
                    })
                  : localize('com_kgk_log_audited')}
              </Dialog.Description>
            </div>
            <CloseButton onClick={onClose} label={localize('com_ui_close')} />
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-8">
            {isLoading && <LoadingState />}
            {error && (
              <p role="alert" className="m-0 text-sm text-(--cui-color-text-danger)">
                {errorText(error, localize('com_kgk_load_failed'), localize)}
              </p>
            )}
            {data && (
              <div className="flex flex-col gap-3">
                {data.messages.map((m, i) => (
                  <Message key={i} message={m} />
                ))}
                {data.response && (
                  <Message message={{ role: 'assistant', content: data.response }} />
                )}
                {data.error && (
                  <div
                    role="note"
                    className="rounded-lg border border-(--cui-color-accent-danger) p-3 text-sm wrap-break-word whitespace-pre-wrap text-(--cui-color-text-default)"
                  >
                    <div className="mb-1 text-xs font-semibold text-(--cui-color-accent-danger)">
                      {localize('com_kgk_log_error')}
                    </div>
                    {data.error}
                  </div>
                )}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Message({ message }: t.KgkMessageProps) {
  const { role, content, toolCalls } = message;
  const localize = useLocalize();
  const roleKey = `com_kgk_role_${role}`;
  const label = localize(roleKey) === roleKey ? role : localize(roleKey);
  return (
    <div
      className={cn(
        'rounded-lg border border-(--cui-color-stroke-default) p-3',
        role === 'user' && 'bg-(--cui-color-background-muted)',
      )}
    >
      <div className="mb-1 text-xs font-semibold text-(--cui-color-text-muted) uppercase">
        {label}
      </div>
      {content && role === 'system' && (
        <details className="text-sm text-(--cui-color-text-muted)">
          <summary className="cursor-pointer">{localize('com_kgk_show_system')}</summary>
          <div className="mt-2 wrap-break-word whitespace-pre-wrap">{content}</div>
        </details>
      )}
      {content && role !== 'system' && (
        <div className="text-sm wrap-break-word whitespace-pre-wrap text-(--cui-color-text-default)">
          {content}
        </div>
      )}
      {toolCalls && toolCalls.length > 0 && (
        <div className="mt-1 text-xs text-(--cui-color-text-muted)">
          {localize('com_kgk_tool_calls', { tools: toolCalls.join(', ') })}
        </div>
      )}
    </div>
  );
}
