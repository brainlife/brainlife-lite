export interface PublicS3Object {
    key: string;
    size?: number;
    lastModified?: string;
    isFolder: boolean;
}

export function normalizePrefix(prefix: string) {
    const trimmed = prefix.trim().replace(/^\/+/, '');
    if (!trimmed) return '';
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

export function formatDate(date?: string) {
    if (!date) return '';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString();
}

export function buildBreadcrumbs(rootPrefix: string, currentPath: string) {
    const root = normalizePrefix(rootPrefix);
    const relative = currentPath.startsWith(root) ? currentPath.slice(root.length) : currentPath;
    const parts = relative.split('/').filter(Boolean);
    const breadcrumbs = [{ label: root.replace(/\/$/, '') || 'root', path: root }];
    let running = root;
    parts.forEach((part) => {
        running += `${part}/`;
        breadcrumbs.push({ label: part, path: running });
    });
    return breadcrumbs;
}

/** Parses an S3 ListObjectsV2 XML response into this level's folders first, then files, each sorted by name. */
export function parseS3Listing(xmlText: string, currentPath: string): PublicS3Object[] {
    const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
    const xmlError = xml.querySelector('Error > Message')?.textContent;
    if (xmlError) throw new Error(xmlError);

    const items: PublicS3Object[] = [];
    xml.querySelectorAll('CommonPrefixes').forEach((element) => {
        const prefix = element.querySelector('Prefix')?.textContent || '';
        if (!prefix || prefix === currentPath) return;
        const name = prefix.slice(currentPath.length).replace(/\/$/, '');
        if (!name) return;
        items.push({ key: name, isFolder: true });
    });

    xml.querySelectorAll('Contents').forEach((element) => {
        const key = element.querySelector('Key')?.textContent || '';
        if (!key || key === currentPath || key.endsWith('/')) return;
        const name = key.slice(currentPath.length);
        if (!name || name.includes('/')) return;
        items.push({
            key: name,
            isFolder: false,
            size: Number(element.querySelector('Size')?.textContent || 0),
            lastModified: element.querySelector('LastModified')?.textContent || undefined,
        });
    });

    return items.sort((left, right) => {
        if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
        return left.key.localeCompare(right.key);
    });
}

/** The folder that holds `path`, or the root when that folder would sit outside it. */
export function parentPrefix(path: string, root: string) {
    const trimmed = path.replace(/\/$/, '');
    const separatorIndex = trimmed.lastIndexOf('/');
    const parentPath = separatorIndex >= 0 ? trimmed.slice(0, separatorIndex + 1) : root;
    return parentPath.startsWith(root) ? parentPath : root;
}

/** One level up from `currentPath`, never above the root. */
export function parentPathWithinRoot(currentPath: string, root: string) {
    const parts = currentPath.replace(/\/$/, '').split('/').filter(Boolean);
    parts.pop();
    const nextPath = parts.length ? `${parts.join('/')}/` : '';
    return nextPath.length >= root.length && nextPath.startsWith(root) ? nextPath : root;
}
