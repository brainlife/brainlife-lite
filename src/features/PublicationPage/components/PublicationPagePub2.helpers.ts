import type {
    IPublicationDetailGroup,
    IPublicationGroupInteractiveVisualization,
} from '@/domains/publication/Publication.model';

export type VizTabId = 'images' | `viewer-${number}`;

export function getViewerLinks(group: IPublicationDetailGroup | undefined) {
    return (group?.viewerLinks || [])
        .map((viewerLink, index) => ({ ...viewerLink, index }))
        .filter((viewerLink) => !!viewerLink.url);
}

export function getPlaylistVideos(group: IPublicationDetailGroup | undefined) {
    return (group?.videoPlaylist || []).filter((movie) => movie.url);
}

export function getGroupPaths(group: IPublicationDetailGroup | undefined, subjectIndex: number) {
    const hasSubjectPaths = !!group?.subjects?.some((subject) => (subject.paths || []).length > 0);
    const subjectPaths = group?.subjects?.[subjectIndex]?.paths || [];
    return { hasSubjectPaths, groupPaths: hasSubjectPaths ? subjectPaths : group?.selectedPaths || [] };
}

export function isViewerActivated(
    visualization: IPublicationGroupInteractiveVisualization,
    isActivatedByClick: boolean
): boolean {
    return (
        visualization.autoload !== false ||
        visualization.viewer === 'neuroglancer' ||
        visualization.viewer === 'zarrview' ||
        isActivatedByClick
    );
}

export function getActivationKey(groupIndex: number, itemIndex: number): string {
    return `${groupIndex}-${itemIndex}`;
}

export function publicationListsUser(people: unknown[] | undefined, userId: string | undefined): boolean {
    if (!userId) return false;
    return (people ?? []).some((person) => {
        if (typeof person === 'string' || typeof person === 'number') return String(person) === userId;
        if (!person || typeof person !== 'object' || !('sub' in person)) return false;
        const sub = person.sub;
        return (typeof sub === 'string' || typeof sub === 'number') && String(sub) === userId;
    });
}

export function getContactLabel(contact: unknown): string {
    if (!contact) return 'Unknown';
    if (typeof contact === 'string') return contact;
    const maybeContact = contact as { fullname?: string; email?: string };
    return maybeContact.fullname || maybeContact.email || 'Unknown';
}

export function buildApaCitation({
    authorNames,
    createDate,
    title,
    doi,
}: {
    authorNames: string[];
    createDate?: string;
    title?: string;
    doi?: string;
}): string {
    const year = createDate ? new Date(createDate).getFullYear() : 'n.d.';

    let authorStr = '';
    if (authorNames.length === 1) {
        authorStr = authorNames[0] || '';
    } else if (authorNames.length > 1) {
        authorStr = `${authorNames.slice(0, -1).join(', ')}, & ${authorNames[authorNames.length - 1]}`;
    }

    const parts = [];
    if (authorStr) parts.push(authorStr);
    parts.push(`(${year}).`);
    parts.push(`${title || ''}.`);
    if (doi) parts.push(`https://doi.org/${doi}`);

    return parts.join(' ').trim();
}
