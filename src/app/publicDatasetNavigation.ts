import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const PUBLIC_DATASETS_PATH = '/public-datasets';
const STORAGE_KEY = 'public-dataset-navigation-v1';
const MAX_AGE = 12 * 60 * 60 * 1000;
type SearchContext = { url: string; scrollY: number; savedAt: number };
let memory: Record<string, SearchContext> = {};

function validContext(value: unknown): value is SearchContext {
    return (
        typeof value === 'object' &&
        value !== null &&
        'url' in value &&
        'scrollY' in value &&
        'savedAt' in value &&
        typeof value.url === 'string' &&
        (value.url === PUBLIC_DATASETS_PATH || value.url.startsWith(`${PUBLIC_DATASETS_PATH}?`)) &&
        typeof value.scrollY === 'number' &&
        Number.isFinite(value.scrollY) &&
        value.scrollY >= 0 &&
        typeof value.savedAt === 'number' &&
        Number.isFinite(value.savedAt) &&
        value.savedAt <= Date.now() &&
        Date.now() - value.savedAt < MAX_AGE
    );
}

/** The stored entries, unchecked: pass each one through validContext before using it. */
function readContexts(): Record<string, unknown> {
    try {
        const value = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') as unknown;
        return value && typeof value === 'object' && !Array.isArray(value) ? { ...value } : {};
    } catch {
        return memory;
    }
}

function detailRoot(path: string) {
    return path.match(/^\/public-datasets\/(dandi|ember|bossdb|library)\/[^/?#]+/)?.[0] ?? path;
}

export function rememberDatasetSearch(detailPath: string, url: string, scrollY = window.scrollY) {
    const context = { url, scrollY, savedAt: Date.now() };
    if (!validContext(context)) return;
    const entries = Object.entries(readContexts()).filter((entry): entry is [string, SearchContext] =>
        validContext(entry[1])
    );
    memory = Object.fromEntries(entries.sort((a, b) => a[1].savedAt - b[1].savedAt).slice(-58));
    memory[url] = context;
    memory[detailRoot(detailPath)] = context;
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
    } catch {
        /* Navigation still works without storage. */
    }
}

export function usePublicDatasetBreadcrumb() {
    const location = useLocation();
    const contexts = readContexts();
    const context = contexts[detailRoot(location.pathname)];
    const saved = validContext(context) ? context : undefined;
    return {
        name: 'Public datasets',
        path: saved?.url ?? PUBLIC_DATASETS_PATH,
        state: saved ? { publicDatasetScroll: saved } : undefined,
    };
}

export function useRestoreDatasetSearch(ready: boolean) {
    const location = useLocation();
    const navigationType = useNavigationType();
    const url = location.pathname + location.search;
    const pending = useRef<SearchContext | null | undefined>(undefined);
    if (pending.current === undefined) {
        const state = location.state as { publicDatasetScroll?: unknown } | null;
        const context = state?.publicDatasetScroll ?? (navigationType === 'POP' ? readContexts()[url] : null);
        pending.current = validContext(context) && context.url === url ? context : null;
    }
    useEffect(() => {
        if (!ready || !pending.current) return;
        const context = pending.current;
        // A filter change before loading completes must not restore an older search.
        if (context.url !== url) {
            pending.current = null;
            return;
        }
        const frame = requestAnimationFrame(() => {
            window.scrollTo({ top: context.scrollY, behavior: 'instant' });
            pending.current = null;
        });
        return () => cancelAnimationFrame(frame);
    }, [ready, url]);
}
