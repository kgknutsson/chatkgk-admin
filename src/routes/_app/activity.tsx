import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { AccessDenied, PermissionsUnavailable } from '@/components/shared';
import type * as t from '@/types';
import { ActivityPage } from '@/components/kgk';
import { SystemCapabilities } from '@/constants';
import { useCapabilities } from '@/hooks';

interface ActivitySearch {
  tab?: string;
  user?: string;
}

function isValidTab(value?: string): value is t.KgkActivityTab {
  return value === 'usage' || value === 'prompts' || value === 'audit';
}

export const Route = createFileRoute('/_app/activity')({
  validateSearch: (search: Record<string, unknown>): ActivitySearch => ({
    tab: typeof search.tab === 'string' ? search.tab : undefined,
    user: typeof search.user === 'string' ? search.user : undefined,
  }),
  component: ActivityRoute,
});

function ActivityRoute() {
  const { tab, user } = Route.useSearch();
  const { hasCapability, isLoading, isError } = useCapabilities();
  const navigate = useNavigate({ from: '/activity' });

  if (isLoading) return null;
  if (isError) return <PermissionsUnavailable />;
  if (!hasCapability(SystemCapabilities.READ_USERS)) return <AccessDenied />;

  const fallbackTab: t.KgkActivityTab = user ? 'prompts' : 'usage';
  const activeTab: t.KgkActivityTab = isValidTab(tab) ? tab : fallbackTab;

  return (
    <ActivityPage
      activeTab={activeTab}
      user={user ?? ''}
      onTabChange={(value) => {
        if (isValidTab(value)) navigate({ search: { tab: value } });
      }}
      onShowUser={(email) => navigate({ search: { tab: 'prompts', user: email } })}
    />
  );
}
