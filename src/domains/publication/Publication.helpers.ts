const DRIVE_ID_PATTERNS: RegExp[] = [
    /lh3\.googleusercontent\.com\/d\/([A-Za-z0-9_-]{10,})/i,
    /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/i,
    /drive\.google\.com\/(?:uc|open|thumbnail)\?[^#]*\bid=([A-Za-z0-9_-]{10,})/i,
    /drive\.usercontent\.google\.com\/(?:download|uc)\?[^#]*\bid=([A-Za-z0-9_-]{10,})/i,
];

const extractGoogleDriveId = (url: string): string | undefined => {
    for (const pattern of DRIVE_ID_PATTERNS) {
        const match = url.match(pattern);
        if (match?.[1]) return match[1];
    }
    return undefined;
};

export const resolveBannerImageUrl = (url?: string | null): string | undefined => {
    if (!url) return undefined;

    const trimmed = url.trim();
    if (!trimmed) return undefined;

    const driveId = extractGoogleDriveId(trimmed);

    return driveId ? `https://lh3.googleusercontent.com/d/${driveId}` : trimmed;
};

export function buildVisualizationApiUrl(path: string) {
    const apiBase = import.meta.env.VITE_WAREHOUSE_API_URL || '/api/warehouse/';
    return `${apiBase.replace(/\/*$/, '/')}${path.replace(/^\/*/, '')}`;
}

export function buildVisualizationDataUrl(
    publicationId: string,
    groupRef: string,
    visualizationIndex: number,
    filename: string
) {
    const encodedFilename = filename.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return buildVisualizationApiUrl(
        `pub/${encodeURIComponent(publicationId)}/viz-data/${encodeURIComponent(groupRef)}/${visualizationIndex}/${encodedFilename}`
    );
}

export function buildVisualizationListUrl(publicationId: string, groupRef: string, visualizationIndex: number) {
    return buildVisualizationApiUrl(
        `pub/${encodeURIComponent(publicationId)}/viz-data-list/${encodeURIComponent(groupRef)}/${visualizationIndex}`
    );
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
