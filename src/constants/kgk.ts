/** KGK additions: shared values of the ChatKGK pages. */

export const KGK_LOG_PAGE_SIZE = 50;

export const KGK_DAY_RANGES = [7, 30, 90] as const;

export const KGK_TABLE =
  'overflow-x-auto rounded-lg border border-(--cui-color-stroke-default) bg-(--cui-color-background-panel)';

export const KGK_TH = 'px-4 py-2.5 font-medium text-(--cui-color-text-muted)';

export const KGK_TD = 'px-4 py-3 align-top';

export const KGK_HEAD_ROW =
  'border-b border-(--cui-color-stroke-default) bg-(--cui-color-background-muted)';

export const KGK_ROW = 'border-b border-(--cui-color-stroke-default) last:border-b-0';

export const KGK_TOGGLE =
  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors aria-pressed:bg-(--cui-color-background-active) aria-pressed:text-(--cui-color-text-default) text-(--cui-color-text-muted) hover:bg-(--cui-color-background-hover) hover:text-(--cui-color-text-default)';
