import { expect, it } from 'vitest';
import { groupOrganizations } from './OrganizationsPage.helpers';

it('groups organizations into centers and labs sorted by name', () => {
    const { centers, labs } = groupOrganizations([
        { _id: '1', name: 'Zeta lab', kind: 'lab' },
        { _id: '2', name: 'Imaging center', kind: 'center' },
        { _id: '3', name: 'Alpha lab', kind: 'lab' },
    ]);
    expect(centers.map((c) => c._id)).toEqual(['2']);
    expect(labs.map((l) => l._id)).toEqual(['3', '1']);
});
