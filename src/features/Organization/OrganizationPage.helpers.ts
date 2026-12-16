import { IProtocolRow } from '@/domains/protocol/protocolQueries';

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
