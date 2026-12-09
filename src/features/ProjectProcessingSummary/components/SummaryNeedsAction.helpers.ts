import type { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';

const KIND_ORDER: Record<NeedsActionItem['kind'], number> = { ambiguous: 0, waiting: 1 };

export function describeItem(item: NeedsActionItem) {
    const count = item.affectedGroupCount ?? 0;
    const affected = `${count} subject/session${count === 1 ? '' : 's'}`;
    if (item.kind === 'ambiguous') return `Ambiguous input ${item.inputId} · ${affected}`;
    const missing = (item.missingInputs ?? []).map((input) => input.inputId).join(', ');
    return `Missing ${missing} · ${affected}`;
}

export function sortNeedsActionItems(items: NeedsActionItem[]) {
    return [...items].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
}
