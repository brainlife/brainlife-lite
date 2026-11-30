import { describe, expect, it } from 'vitest';
import { paletteItems } from './CommandPalette.helpers';

const projects = [
    { _id: 'p1', name: 'HCP pilot' },
    { _id: 'p2', name: 'HCP 7T retinotopy' },
    { _id: 'p3', name: 'ABCD subset' },
    { name: 'No id' },
];
const conversations = [
    { id: 's1', name: 'Why did HCP runs fail?' },
    { id: 's2', name: 'Datatype sizes' },
    { id: 's3', name: '' },
];

describe('paletteItems', () => {
    it('offers asking SKAI first, then projects and conversations matching every word', () => {
        expect(paletteItems(' hcp  pilot ', projects, conversations).map((item) => item.key)).toEqual([
            'ask',
            'project-p1',
        ]);
        expect(paletteItems('hcp', projects, conversations).map((item) => item.label)).toEqual([
            'Ask SKAI: “hcp”',
            'HCP pilot',
            'HCP 7T retinotopy',
            'Why did HCP runs fail?',
        ]);
    });

    it('links projects and conversations to their pages', () => {
        const items = paletteItems('hcp', projects, conversations);
        expect(items[1]).toMatchObject({ kind: 'project', to: '/projects/p1' });
        expect(items[3]).toMatchObject({ kind: 'conversation', to: '/skai/s1' });
        expect(items[0]).toMatchObject({ kind: 'ask', prompt: 'hcp' });
    });

    it('shows recent conversations when nothing is typed', () => {
        expect(paletteItems('', projects, conversations).map((item) => item.label)).toEqual([
            'Why did HCP runs fail?',
            'Datatype sizes',
            'Untitled conversation',
        ]);
    });

    it('lists the most recently updated conversations first, undated ones last', () => {
        const dated = [
            { id: 'old', name: 'Old', updatedAt: '2026-01-01T00:00:00Z' },
            { id: 'undated', name: 'Undated' },
            { id: 'new', name: 'New', updatedAt: '2026-03-01T00:00:00Z' },
            { id: 'mid', name: 'Mid', updatedAt: '2026-02-01T00:00:00Z' },
        ];
        expect(paletteItems('', [], dated).map((item) => item.key)).toEqual([
            'conversation-new',
            'conversation-mid',
            'conversation-old',
        ]);
        expect(dated.map((conversation) => conversation.id)).toEqual(['old', 'undated', 'new', 'mid']);
    });
});
