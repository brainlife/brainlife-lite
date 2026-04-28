/**
 * Resolve a banner image URL to a more cache-friendly form.
 *
 * Google Drive's `lh3.googleusercontent.com/d/<ID>` endpoint applies
 * referrer-based rate limiting that returns 429 Too Many Requests for
 * unfamiliar origins (e.g., `localhost`). Two mitigations are needed:
 *   1. Use a stable, canonical URL form so the browser/CDN can cache it.
 *   2. At the render site, set `referrerPolicy="no-referrer"` so the
 *      origin isn't sent (CSS `background-image` cannot do this, so the
 *      banner must be rendered as an `<img>` element).
 *
 * Recognized Drive URLs are normalized to the canonical lh3 form:
 *   https://lh3.googleusercontent.com/d/<ID>
 *
 * Any URL that doesn't match a known Google Drive form is returned as-is.
 */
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

    const id = extractGoogleDriveId(trimmed);
    if (id) {
        return `https://lh3.googleusercontent.com/d/${id}`;
    }
    return trimmed;
};
