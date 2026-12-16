import {
    IPublicationDetail,
    IPublicationGroup,
    IPublicationGroupAuthor,
} from '@/domains/publication/Publication.model';
import { describe, expect, it } from 'vitest';
import {
    affiliationNamesFor,
    emptyGroup,
    normalizeAuthor,
    normalizePublication,
    publicationGroupSectionPropsAreEqual,
    removeAffiliationAt,
    summarizeAffiliationNames,
    toggleAuthorAffiliation,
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

describe('author affiliation helpers', () => {
    it('normalizes string authors', () => {
        expect(normalizeAuthor('Ada')).toEqual({ name: 'Ada', aff: [] });
        const author = { name: 'Bo', aff: [1] };
        expect(normalizeAuthor(author)).toBe(author);
    });

    it('names affiliations with a fallback for blanks and missing ones', () => {
        expect(affiliationNamesFor({ name: 'A', aff: [0, 1, 5] }, ['Lab', ' '])).toEqual([
            'Lab',
            'Affiliation 2',
            'Affiliation 6',
        ]);
    });

    it('summarizes affiliation names', () => {
        expect(summarizeAffiliationNames([])).toBe('No affiliations');
        expect(summarizeAffiliationNames(['Lab'])).toBe('Lab');
        expect(summarizeAffiliationNames(['A', 'B'])).toBe('2 affiliations');
    });

    it('removes an affiliation and reindexes authors', () => {
        const result = removeAffiliationAt(
            {
                affiliations: ['A', 'B', 'C'],
                authors: ['Solo', { name: 'X', aff: [0, 1, 2] }],
            },
            1
        );
        expect(result.affiliations).toEqual(['A', 'C']);
        expect(result.authors).toEqual([
            { name: 'Solo', aff: [] },
            { name: 'X', aff: [0, 1] },
        ]);
    });

    it('toggles an author affiliation and keeps indexes sorted', () => {
        const authors = [{ name: 'X', aff: [2] }];
        expect(normalizeAuthor(toggleAuthorAffiliation(authors, 0, 0)[0]).aff).toEqual([0, 2]);
        expect(normalizeAuthor(toggleAuthorAffiliation(authors, 0, 2)[0]).aff).toEqual([]);
        expect(authors[0].aff).toEqual([2]);
    });

    it('treats stored string affiliation indexes as numbers when toggling', () => {
        const authors = [{ name: 'X', aff: ['1'] as unknown as number[] }];
        expect(normalizeAuthor(toggleAuthorAffiliation(authors, 0, 1)[0]).aff).toEqual([]);
        expect(normalizeAuthor(toggleAuthorAffiliation(authors, 0, 0)[0]).aff).toEqual([0, 1]);
    });

    it('handles authors stored without affiliations', () => {
        const author = { name: 'X' } as IPublicationGroupAuthor;
        expect(affiliationNamesFor(author, ['Lab'])).toEqual([]);
        expect(normalizeAuthor(toggleAuthorAffiliation([author], 0, 0)[0]).aff).toEqual([0]);
        expect(removeAffiliationAt({ affiliations: ['A'], authors: [author] }, 0).authors).toEqual([
            { name: 'X', aff: [] },
        ]);
    });
});
