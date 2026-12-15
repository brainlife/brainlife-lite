export type DicompareMessage =
    | { type: 'dicompare:ready' }
    | { type: 'dicompare:open-failed'; message: string }
    | { type: 'dicompare:saved'; protocol: string; version: number }
    | { type: 'dicompare:report-saved'; report: string | null; status: string };

/** Reads a message posted by the embedded dicompare; null for anything that is not one of its four events. */
export function parseDicompareMessage(data: unknown): DicompareMessage | null {
    if (typeof data !== 'object' || data === null) return null;
    const msg = data as Record<string, unknown>;
    switch (msg.type) {
        case 'dicompare:ready':
            return { type: 'dicompare:ready' };
        case 'dicompare:open-failed':
            return {
                type: 'dicompare:open-failed',
                message: typeof msg.message === 'string' ? msg.message : 'This protocol could not be opened',
            };
        case 'dicompare:saved':
            return typeof msg.protocol === 'string' && typeof msg.version === 'number'
                ? { type: 'dicompare:saved', protocol: msg.protocol, version: msg.version }
                : null;
        case 'dicompare:report-saved':
            return typeof msg.status === 'string'
                ? {
                      type: 'dicompare:report-saved',
                      report: typeof msg.report === 'string' ? msg.report : null,
                      status: msg.status,
                  }
                : null;
        default:
            return null;
    }
}
