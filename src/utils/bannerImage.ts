const DRIVE_ID_PATTERNS: RegExp[] = [
    /lh3\.googleusercontent\.com\/d\/([A-Za-z0-9_-]{10,})/i,
    /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/i,
    /drive\.google\.com\/(?:uc|open|thumbnail)\?[^#]*\bid=([A-Za-z0-9_-]{10,})/i,
    /drive\.usercontent\.google\.com\/(?:download|uc)\?[^#]*\bid=([A-Za-z0-9_-]{10,})/i,
];

export const extractGoogleDriveId = (url: string): string | undefined => {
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
