import { IProtocolRow, IProtocolUsage } from '@/domains/protocol/protocolQueries';

export function basedOnLabel(basedOn: IProtocolRow['based_on']): string | null {
    if (!basedOn) return null;
    return basedOn.name
        ? `Based on ${basedOn.name} v${basedOn.version}`
        : `Based on a center protocol v${basedOn.version}`;
}

export function protocolRowActions(
    row: IProtocolRow,
    page: { kind: 'lab' | 'center'; canEdit: boolean }
): { canOpenInDicompare: boolean; canRename: boolean; canCopyToLab: boolean } {
    return {
        canOpenInDicompare: page.canEdit && row.scope === page.kind,
        canRename: page.canEdit && row.scope === page.kind,
        canCopyToLab: page.kind === 'lab' && page.canEdit && row.scope === 'center',
    };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "Used by 12 projects · 4 on an older version · 2 with flagged sessions · +8 private projects you can't see" */
export function usageSummary(usage: IProtocolUsage | undefined): string[] {
    if (!usage || usage.projects + usage.hidden === 0) return ['Not used by any project yet'];
    const parts: string[] = [];
    if (usage.projects) parts.push(`Used by ${plural(usage.projects, 'project', 'projects')}`);
    if (usage.older) parts.push(`${usage.older} on an older version`);
    if (usage.flagged) parts.push(`${usage.flagged} with flagged sessions`);
    if (usage.hidden) {
        const hidden = plural(usage.hidden, "private project you can't see", "private projects you can't see");
        parts.push(usage.projects ? `+${hidden}` : `Used by ${hidden}`);
    }
    return parts;
}
