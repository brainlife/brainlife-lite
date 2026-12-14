import { expect, it } from 'vitest';
import { IProtocolRow } from '@/domains/protocol/protocolQueries';
import { basedOnLabel, protocolRowActions, usageSummary } from './OrganizationPage.helpers';

const row = (scope: IProtocolRow['scope']): IProtocolRow => ({
    _id: 'p',
    name: 'n',
    scope,
    owner: { kind: 'organization', id: 'o' },
    current_version: 1,
});

it('labels a visible source with its name and version', () => {
    expect(basedOnLabel({ protocol: 'x', version: 3, name: 'Center T1', newer: false })).toBe('Based on Center T1 v3');
    expect(basedOnLabel(null)).toBeNull();
    expect(basedOnLabel(undefined)).toBeNull();
});
it('labels a hidden source as a center protocol', () => {
    expect(basedOnLabel({ protocol: 'x', version: 2, name: null, newer: null })).toBe('Based on a center protocol v2');
});
it('offers Copy to lab only to lab admins on center rows', () => {
    expect(protocolRowActions(row('center'), { kind: 'lab', canEdit: true }).canCopyToLab).toBe(true);
    expect(protocolRowActions(row('center'), { kind: 'lab', canEdit: false }).canCopyToLab).toBe(false);
    expect(protocolRowActions(row('lab'), { kind: 'lab', canEdit: true }).canCopyToLab).toBe(false);
    expect(protocolRowActions(row('center'), { kind: 'center', canEdit: true }).canCopyToLab).toBe(false);
});
it('does not offer Open in dicompare on a center row of a lab page', () => {
    expect(protocolRowActions(row('center'), { kind: 'lab', canEdit: true }).canOpenInDicompare).toBe(false);
    expect(protocolRowActions(row('lab'), { kind: 'lab', canEdit: true }).canOpenInDicompare).toBe(true);
    expect(protocolRowActions(row('lab'), { kind: 'lab', canEdit: false }).canOpenInDicompare).toBe(false);
});
it('offers Rename wherever the viewer can edit a row of this organization', () => {
    expect(protocolRowActions(row('lab'), { kind: 'lab', canEdit: true }).canRename).toBe(true);
    expect(protocolRowActions(row('lab'), { kind: 'lab', canEdit: false }).canRename).toBe(false);
    expect(protocolRowActions(row('center'), { kind: 'lab', canEdit: true }).canRename).toBe(false);
});

it('summarizes who uses a protocol', () => {
    expect(usageSummary(undefined)).toEqual(['Not used by any project yet']);
    expect(usageSummary({ projects: 0, older: 0, flagged: 0, hidden: 0 })).toEqual(['Not used by any project yet']);
    expect(usageSummary({ projects: 1, older: 0, flagged: 0, hidden: 0 })).toEqual(['Used by 1 project']);
    expect(usageSummary({ projects: 12, older: 4, flagged: 2, hidden: 8 })).toEqual([
        'Used by 12 projects',
        '4 on an older version',
        '2 with flagged sessions',
        "+8 private projects you can't see",
    ]);
    expect(usageSummary({ projects: 0, older: 0, flagged: 0, hidden: 1 })).toEqual([
        "Used by 1 private project you can't see",
    ]);
});
