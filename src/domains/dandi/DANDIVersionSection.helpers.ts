const TERM_PREFIX = /^(dcite|dandi|spdx):/i;
const ORCID_ID = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i;

export function dandiTermLabel(value: string): string {
    return value
        .replace(TERM_PREFIX, '')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/_/g, ' ')
        .trim();
}

export function dandiLicenseLabel(license: string): string {
    return license.replace(/^spdx:/i, '');
}

export function dandiIdentifierHref(identifier?: string): string | undefined {
    if (!identifier) return undefined;
    if (/^https?:\/\//i.test(identifier)) return identifier;
    if (/^doi:/i.test(identifier)) return `https://doi.org/${identifier.slice(4)}`;
    if (/^orcid:/i.test(identifier)) return `https://orcid.org/${identifier.slice(6)}`;
    if (ORCID_ID.test(identifier)) return `https://orcid.org/${identifier}`;
    return undefined;
}
