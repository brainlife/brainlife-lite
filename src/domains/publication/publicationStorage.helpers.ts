export interface BrowserItem {
    name: string;
    key: string;
    isFile: boolean;
    isFolder: boolean;
    size?: number;
    lastModified?: string;
    url?: string;
}

export interface RootEntry {
    name: string;
    key: string;
    isFolder: boolean;
    url?: string;
}

export interface SubjectDataset extends RootEntry {
    datasetId: string;
}

export interface SubjectFile extends BrowserItem {
    datasetId: string;
    datatype?: string;
    datatypeTags?: string[];
}

export interface S3Level {
    folders: BrowserItem[];
    files: BrowserItem[];
    isTruncated?: boolean;
    nextContinuationToken?: string;
}

export interface Breadcrumb {
    label: string;
    path: string;
}

const DATASET_ID_PATTERN = /(?:^|\/)([0-9a-fA-F]{24})\/?$/;
const COHORT_ORDER = ['HCP', 'CamCAN', 'PING'];

export function canonicalCohortName(cohort: string): string {
    const normalized = cohort.replace(/[-_\s]/g, '').toLowerCase();
    if (normalized === 'hcp') return 'HCP';
    if (normalized === 'camcan') return 'CamCAN';
    if (normalized === 'ping') return 'PING';
    return cohort;
}

export function sortCohorts(cohorts: string[]): string[] {
    return [...cohorts].sort((left, right) => {
        const leftIndex = COHORT_ORDER.indexOf(canonicalCohortName(left));
        const rightIndex = COHORT_ORDER.indexOf(canonicalCohortName(right));
        if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
        if (leftIndex === -1) return 1;
        if (rightIndex === -1) return -1;
        return leftIndex - rightIndex;
    });
}

export function normalizeKey(key: string): string {
    return key.trim().replace(/^\/+/, '');
}

export function ensureTrailingSlash(key: string): string {
    return key.endsWith('/') ? key : `${key}/`;
}

export function normalizePrefix(prefix?: string): string {
    if (!prefix) return '';
    return ensureTrailingSlash(normalizeKey(prefix));
}

export function coerceRootEntry(rawPath: unknown): RootEntry | null {
    if (typeof rawPath === 'string') {
        const normalized = normalizeKey(rawPath);
        if (!normalized) return null;
        const isFolder = normalized.endsWith('/') || !normalized.split('/').pop()?.includes('.');
        const key = isFolder ? ensureTrailingSlash(normalized) : normalized;
        return {
            name: key.replace(/\/$/, '').split('/').pop() || key,
            key,
            isFolder,
        };
    }
    if (!rawPath || typeof rawPath !== 'object') return null;

    const candidate = rawPath as {
        path?: unknown;
        key?: unknown;
        name?: unknown;
        isFolder?: unknown;
        url?: unknown;
        downloadUrl?: unknown;
        download_url?: unknown;
    };
    const keyValue =
        (typeof candidate.path === 'string' && candidate.path) ||
        (typeof candidate.key === 'string' && candidate.key) ||
        '';
    const normalizedKey = normalizeKey(keyValue);
    if (!normalizedKey) return null;

    const explicitFolder = typeof candidate.isFolder === 'boolean' ? candidate.isFolder : undefined;
    const isFolder =
        explicitFolder !== undefined
            ? explicitFolder
            : normalizedKey.endsWith('/') || !normalizedKey.split('/').pop()?.includes('.');
    const key = isFolder ? ensureTrailingSlash(normalizedKey) : normalizedKey;
    const directUrl =
        (typeof candidate.downloadUrl === 'string' && candidate.downloadUrl) ||
        (typeof candidate.download_url === 'string' && candidate.download_url) ||
        (typeof candidate.url === 'string' && /^https?:\/\//.test(candidate.url) && candidate.url) ||
        undefined;

    return {
        name: (typeof candidate.name === 'string' && candidate.name) || key.replace(/\/$/, '').split('/').pop() || key,
        key,
        isFolder,
        url: directUrl,
    };
}

export function buildRootEntries(paths: unknown[]): RootEntry[] {
    const deduplicated = new Map<string, RootEntry>();
    paths.forEach((pathCandidate) => {
        const entry = coerceRootEntry(pathCandidate);
        if (entry && !deduplicated.has(entry.key)) deduplicated.set(entry.key, entry);
    });
    return Array.from(deduplicated.values()).sort(compareByFolderThenName);
}

/** Folders first, then by name. */
export function compareByFolderThenName(
    left: { isFolder: boolean; name: string },
    right: { isFolder: boolean; name: string }
): number {
    if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
    return left.name.localeCompare(right.name);
}

/** The longest root folder prefix that contains `folder`. */
export function findActiveRoot(rootPrefixes: string[], folder: string): string | undefined {
    return rootPrefixes
        .filter((prefix) => folder.startsWith(prefix))
        .sort((left, right) => right.length - left.length)[0];
}

export function buildBreadcrumbs(currentFolder: string, rootEntries: RootEntry[], activeRoot?: string): Breadcrumb[] {
    if (!currentFolder || !activeRoot) return [];

    const rootLabel = rootEntries.find((entry) => entry.key === activeRoot)?.name || activeRoot;
    const relative = currentFolder.slice(activeRoot.length).replace(/\/$/, '');
    const crumbs = [{ label: rootLabel, path: activeRoot }];
    let running = activeRoot;
    relative
        .split('/')
        .filter(Boolean)
        .forEach((segment) => {
            running = `${running}${segment}/`;
            crumbs.push({ label: segment, path: running });
        });
    return crumbs;
}

/** The folder one level above `currentFolder`, never leaving the active root; '' when already at the top. */
export function parentFolder(currentFolder: string, activeRoot?: string): string {
    if (!currentFolder) return '';
    if (!activeRoot || currentFolder === activeRoot) return '';

    const segments = currentFolder.replace(/\/$/, '').split('/').filter(Boolean);
    segments.pop();
    const parent = segments.length ? `${segments.join('/')}/` : '';
    return parent.startsWith(activeRoot) ? parent : activeRoot;
}

export function joinS3Url(bucketName: string, key: string): string {
    const encodedKey = key
        .split('/')
        .filter(Boolean)
        .map((segment) => encodeURIComponent(segment))
        .join('/');
    return `https://${bucketName}.s3.amazonaws.com/${encodedKey}`;
}

export function datasetIdFromKey(key: string): string | undefined {
    return key.match(DATASET_ID_PATTERN)?.[1];
}

export function parseS3Level(xmlText: string, currentPath: string): S3Level {
    const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
    const xmlError = xml.querySelector('Error > Message')?.textContent;
    if (xmlError) throw new Error(xmlError);
    if (xml.querySelector('parsererror')) throw new Error('Invalid S3 listing response.');

    const folders: BrowserItem[] = [];
    const files: BrowserItem[] = [];
    xml.querySelectorAll('CommonPrefixes').forEach((element) => {
        const prefix = element.querySelector('Prefix')?.textContent || '';
        if (!prefix || prefix === currentPath) return;
        const name = prefix.slice(currentPath.length).replace(/\/$/, '');
        if (name) folders.push({ name, key: prefix, isFile: false, isFolder: true });
    });
    xml.querySelectorAll('Contents').forEach((element) => {
        const key = element.querySelector('Key')?.textContent || '';
        if (!key || key === currentPath || key.endsWith('/')) return;
        const name = key.slice(currentPath.length);
        if (!name || name.includes('/')) return;
        files.push({
            name,
            key,
            isFile: true,
            isFolder: false,
            size: Number(element.querySelector('Size')?.textContent || 0),
            lastModified: element.querySelector('LastModified')?.textContent || undefined,
        });
    });
    return {
        folders,
        files,
        isTruncated: xml.querySelector('IsTruncated')?.textContent === 'true',
        nextContinuationToken: xml.querySelector('NextContinuationToken')?.textContent || undefined,
    };
}
