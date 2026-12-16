import { IPublicationDetail, IPublicationGroup } from '@/domains/publication/Publication.model';
import { describe, expect, it } from 'vitest';
import {
    emptyGroup,
    normalizePublication,
    publicationGroupSectionPropsAreEqual,
} from './PublicationSettingsGroups.helpers';

describe('normalizePublication', () => {
    it('retains populated apps and detail metadata while filling group defaults', () => {
        const apps = [{ _id: 'app', name: 'Application', desc: '', inputs: [], outputs: [] }];
        const authors = [{ _id: 'author', name: 'Researcher', aff: [] }];
        const subjects = [{ _id: 'subject', label: 'Subject', paths: ['data/'] }];
        const publication: IPublicationDetail = { groups: [{ name: 'Group', apps, authors, subjects }] };
        const normalized = normalizePublication(publication);

        expect(normalized.groups?.[0].apps).toBe(apps);
        expect(normalized.groups?.[0].authors).toBe(authors);
        expect(normalized.groups?.[0].subjects).toBe(subjects);
        expect(normalized.groups?.[0].s3bucket).toBe('apex-connects');
        expect(normalizePublication(normalized)).toBe(normalized);
    });

    it('keeps nested collections when an overview field changes', () => {
        const authors = [{ name: 'Researcher', aff: [0] }];
        const affiliations = ['Lab'];
        const renamedGroup = { ...emptyGroup(), name: 'Renamed', affiliations, authors };
        const normalized = normalizePublication({ groups: [renamedGroup] } as IPublicationDetail);

        expect(normalized.groups?.[0]).toBe(renamedGroup);
        expect(normalized.groups?.[0].authors).toBe(authors);
        expect(normalized.groups?.[0].affiliations).toBe(affiliations);
    });

    it('normalizes legacy authors and path entries once', () => {
        const normalized = normalizePublication({
            groups: [
                {
                    name: 'Group',
                    authors: ['Researcher'],
                    selectedPaths: [{ path: ' legacy/ ' }] as unknown as string[],
                },
            ],
        } as IPublicationDetail);

        expect(normalized.groups?.[0].authors).toEqual([{ name: 'Researcher', aff: [] }]);
        expect(normalized.groups?.[0].selectedPaths).toEqual(['legacy/']);
        expect(normalized.groups?.[0].s3bucket).toBe('apex-connects');
        expect(normalized.groups?.[0].affiliations).toEqual([]);
    });
});

describe('publicationGroupSectionPropsAreEqual', () => {
    const updateGroup = () => undefined;

    function groupProps(group: IPublicationGroup) {
        return { group, updateGroup };
    }

    it('ignores overview fields and notices section field changes', () => {
        const authors = [{ name: 'Researcher', aff: [] as number[] }];
        const affiliations = ['Lab'];
        const previous = groupProps({ ...emptyGroup(), name: 'Old', desc: 'Short', authors, affiliations });
        const renamed = groupProps({ ...previous.group, name: 'New', readme: 'Longer' });

        expect(publicationGroupSectionPropsAreEqual(['authors', 'affiliations'], [], previous, renamed)).toBe(true);
        expect(
            publicationGroupSectionPropsAreEqual(['authors', 'affiliations'], [], previous, {
                ...renamed,
                group: { ...renamed.group, authors: [{ name: 'Someone else', aff: [] }] },
            })
        ).toBe(false);
    });
});
