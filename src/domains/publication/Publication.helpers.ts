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

export function getPublicationReleaseNameError(releases: ReadonlyArray<{ name?: string }>, index: number): string {
    const name = (releases[index]?.name || '').trim();
    if (!name) return 'Release name is required';

    const normalizedName = name.toLocaleLowerCase();
    const isDuplicate = releases.some((release, releaseIndex) => {
        if (releaseIndex === index) return false;
        return (release.name || '').trim().toLocaleLowerCase() === normalizedName;
    });

    return isDuplicate ? 'Release name already exists' : '';
}
