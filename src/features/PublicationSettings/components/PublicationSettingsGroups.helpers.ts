import type { InteractiveDataset } from '@/domains/dataset/datasetQueries';
import {
    IPublicationDetail,
    IPublicationDetailGroup,
    IPublicationGroup,
    IPublicationGroupAuthor,
    IPublicationGroupSubject,
} from '@/domains/publication/Publication.model';

import type { NonInteractiveMediaType } from '@/features/PublicationSettings/components/publicationGroupMedia.helpers';

export type MediaDraftType = 'interactive' | NonInteractiveMediaType;

function formatBytes(bytes?: number) {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let value = bytes;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit += 1;
    }
    const display = value >= 10 || unit === 0 ? Math.round(value).toString() : value.toFixed(1);
    return `${display} ${units[unit]}`;
}

export function interactiveDatasetLabel(dataset: InteractiveDataset) {
    const subject = typeof dataset.meta?.subject === 'string' ? dataset.meta.subject : 'unknown-subject';
    const session = typeof dataset.meta?.session === 'string' ? ` / ${dataset.meta.session}` : '';
    const datatypeTags = dataset.datatype_tags?.length ? dataset.datatype_tags.join(', ') : 'no datatype tags';
    const storage = dataset.storage ? ` · ${dataset.storage}` : '';
    return `${subject}${session} · ${datatypeTags}${storage} · ${formatBytes(dataset.size)} · ${dataset._id || ''}`;
}

export function interactiveDatasetDatatypeId(dataset?: InteractiveDataset) {
    if (!dataset?.datatype) return '';
    return typeof dataset.datatype === 'string' ? dataset.datatype : dataset.datatype._id || '';
}

export function emptyGroup(): IPublicationGroup {
    return {
        name: '',
        desc: '',
        readme: '',
        affiliations: [],
        authors: [],
        resources: [],
        subjects: [],
        s3bucket: 'apex-connects',
        s3prefix: '',
        selectedPaths: [],
        groupBySubject: false,
        cohortRestrict: false,
        allowedCohorts: [],
        usageNotes: '',
        visualizations: [],
        viewerLinks: [],
        videoPlaylist: [],
        interactiveVisualizations: [],
        apps: [],
        removed: false,
    };
}

function normalizePathEntries(entries: unknown[]): string[] {
    return entries
        .map((entry) => {
            if (typeof entry === 'string') return entry;
            if (!entry || typeof entry !== 'object') return '';

            const candidate = entry as { path?: unknown; key?: unknown; fullPath?: unknown; url?: unknown };
            if (typeof candidate.path === 'string') return candidate.path;
            if (typeof candidate.key === 'string') return candidate.key;
            if (typeof candidate.fullPath === 'string') return candidate.fullPath;
            if (typeof candidate.url === 'string') return candidate.url;
            return '';
        })
        .map((path) => path.trim())
        .filter(Boolean);
}

function sameStrings(left: string[], right: readonly unknown[]) {
    return left.length === right.length && left.every((value, index) => value === right[index]);
}

function normalizeAuthors(authors: IPublicationGroup['authors'] | undefined): IPublicationGroupAuthor[] {
    if (!authors) return [];
    let changed = false;
    const normalizedAuthors = authors.map((author) => {
        if (typeof author === 'string') {
            changed = true;
            return { name: author, aff: [] };
        }
        const name = author.name || '';
        const aff = author.aff || [];
        if (author.name === name && author.aff === aff) return author;
        changed = true;
        return { name, aff };
    });
    return changed ? normalizedAuthors : (authors as IPublicationGroupAuthor[]);
}

function normalizeSubjects(subjects: IPublicationGroup['subjects'] | undefined): IPublicationGroupSubject[] {
    if (!subjects) return [];
    let changed = false;
    const normalizedSubjects = subjects.map((subject) => {
        const currentPaths = subject.paths || [];
        const paths = normalizePathEntries(currentPaths as unknown[]);
        if (subject.paths && sameStrings(paths, currentPaths)) return subject;
        changed = true;
        return { ...subject, paths };
    });
    return changed ? normalizedSubjects : subjects;
}

function normalizeSelectedPaths(paths: IPublicationGroup['selectedPaths'] | undefined): string[] {
    if (!paths) return [];
    const normalizedPaths = normalizePathEntries(paths as unknown[]);
    return sameStrings(normalizedPaths, paths) ? paths : normalizedPaths;
}

function normalizeGroup(group: IPublicationDetailGroup): IPublicationDetailGroup {
    const defaults = emptyGroup();
    const affiliations = group.affiliations || [];
    const authors = normalizeAuthors(group.authors);
    const resources = group.resources || [];
    const subjects = normalizeSubjects(group.subjects);
    const selectedPaths = normalizeSelectedPaths(group.selectedPaths);
    const allowedCohorts = group.allowedCohorts || [];
    const usageNotes = group.usageNotes || '';
    const viewerLinks = group.viewerLinks || [];
    const videoPlaylist = group.videoPlaylist || [];
    const visualizations = group.visualizations || [];
    const interactiveVisualizations = group.interactiveVisualizations || [];
    const apps = group.apps || [];
    const normalizedGroup: IPublicationDetailGroup = {
        ...defaults,
        ...group,
        affiliations,
        authors,
        resources,
        subjects,
        selectedPaths,
        allowedCohorts,
        usageNotes,
        viewerLinks,
        videoPlaylist,
        visualizations,
        interactiveVisualizations,
        apps,
    };

    const alreadyNormalized =
        group.affiliations === affiliations &&
        group.authors === authors &&
        group.resources === resources &&
        group.subjects === subjects &&
        group.selectedPaths === selectedPaths &&
        group.allowedCohorts === allowedCohorts &&
        group.usageNotes === usageNotes &&
        group.viewerLinks === viewerLinks &&
        group.videoPlaylist === videoPlaylist &&
        group.visualizations === visualizations &&
        group.interactiveVisualizations === interactiveVisualizations &&
        group.apps === apps &&
        group.name === normalizedGroup.name &&
        group.desc === normalizedGroup.desc &&
        group.readme === normalizedGroup.readme &&
        group.s3bucket === normalizedGroup.s3bucket &&
        group.s3prefix === normalizedGroup.s3prefix &&
        group.groupBySubject === normalizedGroup.groupBySubject &&
        group.cohortRestrict === normalizedGroup.cohortRestrict &&
        group.removed === normalizedGroup.removed;

    return alreadyNormalized ? group : normalizedGroup;
}

export function normalizePublication(publication: IPublicationDetail): IPublicationDetail {
    const sourceGroups = publication.groups || [];
    const groups = sourceGroups.map((group) => normalizeGroup(group));
    const groupsUnchanged = !!publication.groups && groups.every((group, index) => group === sourceGroups[index]);
    if (groupsUnchanged) return publication;
    return { ...publication, groups };
}

function mapsAreEqual(previous: Map<unknown, unknown>, next: Map<unknown, unknown>) {
    if (previous.size !== next.size) return false;
    for (const [key, value] of previous) {
        if (!Object.is(value, next.get(key))) return false;
    }
    return true;
}

function queryResultsAreEqual(previous: unknown, next: unknown) {
    if (Object.is(previous, next)) return true;
    if (!previous || !next || typeof previous !== 'object' || typeof next !== 'object') return false;
    const previousQuery = previous as {
        status?: unknown;
        data?: unknown;
        error?: unknown;
        isLoading?: unknown;
        isError?: unknown;
    };
    const nextQuery = next as {
        status?: unknown;
        data?: unknown;
        error?: unknown;
        isLoading?: unknown;
        isError?: unknown;
    };
    return (
        previousQuery.status === nextQuery.status &&
        previousQuery.isLoading === nextQuery.isLoading &&
        previousQuery.isError === nextQuery.isError &&
        previousQuery.data === nextQuery.data &&
        previousQuery.error === nextQuery.error
    );
}

export function publicationGroupSectionPropsAreEqual<Props extends { group: IPublicationGroup }>(
    groupFields: readonly (keyof IPublicationGroup)[],
    queryFields: readonly (keyof Props)[],
    previous: Props,
    next: Props
) {
    const previousKeys = Object.keys(previous) as Array<keyof Props>;
    const nextKeys = Object.keys(next) as Array<keyof Props>;
    if (previousKeys.length !== nextKeys.length) return false;

    for (const key of previousKeys) {
        if (!Object.prototype.hasOwnProperty.call(next, key)) return false;
        if (key === 'group') continue;
        if (queryFields.includes(key)) {
            if (!queryResultsAreEqual(previous[key], next[key])) return false;
            continue;
        }
        const previousValue = previous[key];
        const nextValue = next[key];
        if (previousValue instanceof Map && nextValue instanceof Map) {
            if (!mapsAreEqual(previousValue, nextValue)) return false;
            continue;
        }
        if (!Object.is(previousValue, nextValue)) return false;
    }

    return groupFields.every((field) => Object.is(previous.group[field], next.group[field]));
}

export function interactiveDatasetDatatypeName(dataset?: InteractiveDataset) {
    if (!dataset?.datatype) return '';
    return typeof dataset.datatype === 'string'
        ? dataset.datatype
        : dataset.datatype.name || dataset.datatype._id || '';
}

export function updateAt<T>(items: T[], index: number, value: T) {
    const next = [...items];
    next[index] = value;
    return next;
}

export function moveItem<T>(items: T[], fromIndex: number, delta: number) {
    const nextIndex = fromIndex + delta;
    if (nextIndex < 0 || nextIndex >= items.length) return items;
    const next = [...items];
    const [item] = next.splice(fromIndex, 1);
    next.splice(nextIndex, 0, item);
    return next;
}

export function normalizeAuthor(author: string | IPublicationGroupAuthor): IPublicationGroupAuthor {
    return typeof author === 'string' ? { name: author, aff: [] } : author;
}

export function affiliationNamesFor(author: IPublicationGroupAuthor, affiliations: string[] | undefined) {
    return (author.aff || []).map((affiliationIndex) => {
        const name = affiliations?.[affiliationIndex];
        return name?.trim() || `Affiliation ${affiliationIndex + 1}`;
    });
}

export function summarizeAffiliationNames(names: string[]) {
    if (names.length === 0) return 'No affiliations';
    if (names.length === 1) return names[0];
    return `${names.length} affiliations`;
}

/** Drops an affiliation and shifts the affiliation indexes that authors hold. */
export function removeAffiliationAt(
    group: Pick<IPublicationGroup, 'affiliations' | 'authors'>,
    affiliationIndex: number
): Pick<IPublicationGroup, 'affiliations' | 'authors'> {
    const affiliations = [...(group.affiliations || [])];
    affiliations.splice(affiliationIndex, 1);
    const authors = (group.authors || []).map((author) => {
        const normalized = normalizeAuthor(author);
        return {
            ...normalized,
            aff: (normalized.aff || [])
                .filter((idx) => idx !== affiliationIndex)
                .map((idx) => (idx > affiliationIndex ? idx - 1 : idx)),
        };
    });
    return { affiliations, authors };
}

export function toggleAuthorAffiliation(
    authors: NonNullable<IPublicationGroup['authors']>,
    authorIndex: number,
    affiliationIndex: number
) {
    const normalized = normalizeAuthor(authors[authorIndex]);
    // Older publications may store affiliation indexes as strings.
    const current = (normalized.aff || []).map(Number);
    const selected = current.includes(affiliationIndex)
        ? current.filter((item) => item !== affiliationIndex)
        : [...current, affiliationIndex];
    return updateAt(authors, authorIndex, { ...normalized, aff: selected.sort((a, b) => a - b) });
}
