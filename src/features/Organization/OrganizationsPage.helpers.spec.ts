import { expect, it } from 'vitest';
import { organizationTree } from './OrganizationsPage.helpers';

it('puts each lab under its center, and the other labs on their own, sorted by name', () => {
    const { centers, labs } = organizationTree([
        { _id: '1', name: 'Zeta lab', kind: 'lab', parent: '2' },
        { _id: '2', name: 'Imaging center', kind: 'center' },
        { _id: '3', name: 'Alpha lab', kind: 'lab', parent: '2' },
        { _id: '4', name: 'Beta lab', kind: 'lab', parent: 'elsewhere' },
        { _id: '5', name: 'Gamma lab', kind: 'lab' },
    ]);
    expect(centers.map((c) => [c.center._id, c.labs.map((l) => l._id)])).toEqual([['2', ['3', '1']]]);
    expect(labs.map((l) => l._id)).toEqual(['4', '5']);
});
