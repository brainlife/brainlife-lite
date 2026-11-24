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
