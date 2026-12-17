export class DicompareKitError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'DicompareKitError';
    }
}

export type DicompareRendererName = 'DicompareSchemaRenderer' | 'DicompareReportRenderer';
export interface DicompareRenderer {
    render(el: HTMLElement, data: object): void;
}
type Importer = (url: string) => Promise<Record<string, unknown>>;

const CSS_ID = 'dicompare-embed-css';

export function dicompareBaseUrl(env?: string): string {
    const base = env?.trim() || '/dicompare/';
    return base.endsWith('/') ? base : `${base}/`;
}

export function dicompareEditUrl({
    base,
    warehouseUrl,
    protocolId,
    projectId,
    label,
    version,
    embed,
}: {
    base: string;
    warehouseUrl: string;
    protocolId: string;
    projectId?: string;
    label?: string;
    version?: number;
    /** dicompare without its own chrome, to sit in an iframe on a brainlife page; theme follows the page */
    embed?: { theme: 'light' | 'dark' };
}): string {
    const absolute = new URL(warehouseUrl, window.location.origin).toString();
    let url = `${base}workspace?brainlife=${encodeURIComponent(absolute)}&protocol=${encodeURIComponent(protocolId)}`;
    if (projectId) {
        url += `&project=${encodeURIComponent(projectId)}`;
        if (label !== undefined) url += `&label=${encodeURIComponent(label)}`;
        if (version !== undefined) url += `&version=${version}`;
    }
    if (embed) url += `&embed=1&theme=${embed.theme}`;
    return url;
}

export function reportAcquisitionStubs(complianceResults: unknown[]): object[] {
    return complianceResults.map(() => ({}));
}

/** The kit prints `Validation error: ${error}`; a stored `error: true` carries no text of its own. */
export function reportResultsForDisplay(complianceResults: unknown[]): unknown[] {
    return complianceResults.map((r) =>
        r && typeof r === 'object' && (r as { error?: unknown }).error === true
            ? { ...r, error: 'missing from the session or not checked' }
            : r
    );
}

export async function loadDicompareRenderer(
    base: string,
    name: DicompareRendererName,
    importer: Importer = (url) => import(/* @vite-ignore */ url)
): Promise<DicompareRenderer> {
    if (!document.getElementById(CSS_ID)) {
        const link = document.createElement('link');
        link.id = CSS_ID;
        link.rel = 'stylesheet';
        link.href = `${base}embed/dicompare-embed.css`;
        document.head.appendChild(link);
    }
    const mod = await importer(`${base}embed/${name}.js`);
    const Renderer = mod[name];
    if (typeof Renderer !== 'function') {
        throw new DicompareKitError(`${name} is not exported by the embed kit`);
    }
    return new (Renderer as new () => DicompareRenderer)();
}
