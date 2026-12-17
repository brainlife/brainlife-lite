import { describe, expect, it } from 'vitest';
import { IOrganizationPathLevel, scopeText, trailItems } from './organizationPath';

const center: IOrganizationPathLevel = { id: 'c1', name: 'UT Imaging Center', kind: 'center', can_open: true };
const lab: IOrganizationPathLevel = { id: 'l1', name: 'Example Lab', kind: 'lab', can_open: true };

describe('trailItems', () => {
    it('leads with Organizations, links every level but the current one', () => {
        expect(trailItems([center, lab])).toEqual([
            { name: 'Organizations', path: '/organizations' },
            { name: 'UT Imaging Center', kind: 'center', path: '/organizations/c1' },
            { name: 'Example Lab', kind: 'lab' },
        ]);
    });
    it('ends with a project and a tail', () => {
        const items = trailItems([center, lab], {
            project: { id: 'p1', name: 'Aging' },
            tail: [{ name: 'Protocols' }],
        });
        expect(items.map((i) => [i.name, i.path])).toEqual([
            ['Organizations', '/organizations'],
            ['UT Imaging Center', '/organizations/c1'],
            ['Example Lab', '/organizations/l1'],
            ['Aging', '/projects/p1'],
            ['Protocols', undefined],
        ]);
    });
    it('shows levels the viewer cannot open as plain names, without the Organizations list', () => {
        const closed = [
            { ...center, can_open: false },
            { ...lab, can_open: false },
        ];
        expect(trailItems(closed, { project: { id: 'p1', name: 'Aging' } }).map((i) => [i.name, i.path])).toEqual([
            ['UT Imaging Center', undefined],
            ['Example Lab', undefined],
            ['Aging', undefined],
        ]);
    });
});

it('says what the numbers on a page cover', () => {
    expect(scopeText('center', { labs: 2, projects: 18 })).toBe('Center-wide view · 2 labs · 18 projects');
    expect(scopeText('center', { labs: 1 })).toBe('Center-wide view · 1 lab');
    expect(scopeText('lab', { labs: 3, projects: 1 })).toBe('Lab-wide view · 1 project');
    expect(scopeText('lab', {})).toBe('Lab-wide view');
});
