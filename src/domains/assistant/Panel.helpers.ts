import type { IIntegration } from './useAssistant.consts';

// Iframe URLs come from the agent and are replayed on the public share page;
// a javascript: src would run in our origin, where the JWT lives.
export function safeIframeUrl(url: unknown): string | undefined {
    if (typeof url !== 'string') return undefined;
    try {
        return new URL(url).protocol === 'https:' ? url : undefined;
    } catch {
        return undefined;
    }
}

// The address to show for a dedicated app: its start page when the agent gives none, the given address
// when it sits under the app's exact prefix (TractsExplorer is same-origin with the page that holds the
// JWT, so the origin alone is not enough), otherwise null. embed=1 makes the app hide its own chat column.
export function resolveIntegrationUrl(integration: IIntegration | undefined, url?: unknown): string | null {
    if (!integration) return null;
    if (url === undefined) return integration.startUrl;
    if (typeof url !== 'string') return null;
    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        return null;
    }
    const isLocal = integration.prefix.startsWith('http://localhost');
    if (parsed.protocol !== 'https:' && !(isLocal && parsed.protocol === 'http:')) return null;
    if (!parsed.href.startsWith(integration.prefix)) return null;
    if (parsed.searchParams.get('embed') !== '1') parsed.searchParams.set('embed', '1');
    return parsed.href;
}
