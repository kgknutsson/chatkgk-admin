import { Tabs } from '@clickhouse/click-ui';
import type * as t from '@/types';
import { READ_AUDIT_LOG_CAPABILITY, SystemCapabilities } from '@/constants';
import { useCapabilities, useLocalize } from '@/hooks';
import { PromptsTab } from './PromptsTab';
import { UsageTab } from './UsageTab';
import { AuditTab } from './AuditTab';

/** ChatKGK activity: usage per user/model, prompt logs, and the admin-access audit trail. */
export function ActivityPage({ activeTab, user, onTabChange, onShowUser }: t.KgkActivityPageProps) {
  const localize = useLocalize();
  const { hasCapability } = useCapabilities();
  const canReadPrompts = hasCapability(SystemCapabilities.MANAGE_USERS);
  const canReadAudit = hasCapability(READ_AUDIT_LOG_CAPABILITY);
  const allowed: Record<t.KgkActivityTab, boolean> = {
    usage: true,
    prompts: canReadPrompts,
    audit: canReadAudit,
  };
  const resolvedTab: t.KgkActivityTab = allowed[activeTab] ? activeTab : 'usage';

  return (
    <div
      role="region"
      aria-label={localize('com_kgk_activity_title')}
      className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 pt-2"
    >
      <Tabs
        value={resolvedTab}
        onValueChange={onTabChange}
        ariaLabel={localize('com_kgk_activity_title')}
      >
        <Tabs.TriggersList>
          <Tabs.Trigger value="usage">{localize('com_kgk_tab_usage')}</Tabs.Trigger>
          {canReadPrompts && (
            <Tabs.Trigger value="prompts">{localize('com_kgk_tab_prompts')}</Tabs.Trigger>
          )}
          {canReadAudit && (
            <Tabs.Trigger value="audit">{localize('com_kgk_tab_audit')}</Tabs.Trigger>
          )}
        </Tabs.TriggersList>
        <Tabs.Content value="usage" tabIndex={-1} />
        {canReadPrompts && <Tabs.Content value="prompts" tabIndex={-1} />}
        {canReadAudit && <Tabs.Content value="audit" tabIndex={-1} />}
      </Tabs>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-3">
        {resolvedTab === 'usage' && (
          <UsageTab onShowUser={canReadPrompts ? onShowUser : undefined} />
        )}
        {resolvedTab === 'prompts' && <PromptsTab key={user} initialUser={user} />}
        {resolvedTab === 'audit' && <AuditTab />}
      </div>
    </div>
  );
}
