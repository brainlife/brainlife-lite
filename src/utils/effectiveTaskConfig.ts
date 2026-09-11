const REDACTED = '[REDACTED]';

// Match credential-bearing fields without hiding useful fields such as
// access_scheme, access mode, or integrity metadata.
const SENSITIVE_KEY =
    /^(?:authorization|cookie|password|passwd|secret|secret_?key|secret_?access_?key|access_?key|access_?key_?id|api_?key|session_?token|refresh_?token|id_?token|private_?key|credentials?|token)$/i;
const SENSITIVE_QUERY_KEY = /^(?:x-amz-.+|awsaccesskeyid|signature|credential|security-token|token|access_token|key)$/i;

function redactUrl(value: string): string {
    if (!/^https?:\/\//i.test(value)) return value;

    try {
        const url = new URL(value);
        let changed = false;
        for (const key of Array.from(url.searchParams.keys())) {
            if (!SENSITIVE_QUERY_KEY.test(key)) continue;
            url.searchParams.set(key, REDACTED);
            changed = true;
        }
        return changed ? url.toString() : value;
    } catch {
        return value;
    }
}

export function redactEffectiveConfig(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(redactEffectiveConfig);
    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                SENSITIVE_KEY.test(key) ? REDACTED : redactEffectiveConfig(item),
            ])
        );
    }
    return typeof value === 'string' ? redactUrl(value) : value;
}

export function effectiveConfigJson(config: unknown): string {
    return JSON.stringify(redactEffectiveConfig(config ?? {}), null, 2);
}
