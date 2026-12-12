import type { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import type {
    NeedsActionItem,
    NeedsActionMissingInput,
} from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { getId } from '@/lib/common';
import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';

const KIND_ORDER: Record<NeedsActionItem['kind'], number> = { ambiguous: 0, waiting: 1 };

function describeMissingInput(input: NeedsActionMissingInput, datatypeMap?: IDatatypesMap) {
    const datatypeName =
        datatypeMap?.get(getId(input.datatype) ?? '')?.datatype.name ??
        (typeof input.datatype === 'object' ? input.datatype?.name : undefined);
    const details = [datatypeName && formatDatatypeToShortName(datatypeName), ...(input.datatypeTags ?? [])].filter(
        Boolean
    );
    return details.length ? `${input.inputId} (${details.join(', ')})` : input.inputId;
}

export function describeItem(item: NeedsActionItem, datatypeMap?: IDatatypesMap) {
    const count = item.affectedGroupCount ?? 0;
    const affected = `${count} subject/session${count === 1 ? '' : 's'}`;
    if (item.kind === 'ambiguous') return `Ambiguous input ${item.inputId} · ${affected}`;
    const missing = (item.missingInputs ?? []).map((input) => describeMissingInput(input, datatypeMap)).join(', ');
    return `Missing ${missing} · ${affected}`;
}

export function sortNeedsActionItems(items: NeedsActionItem[]) {
    return [...items].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
}
