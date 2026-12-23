import { IResource } from '@/domains/resource/Resource.model';

type ResourceEnvs = NonNullable<IResource['envs']>;

export function stringifyEnvs(envs: IResource['envs']): string {
    return envs && Object.keys(envs).length > 0 ? JSON.stringify(envs, null, 4) : '';
}

// Classic resourceedit.vue keeps the envs as JSON text and sends the parsed object as `resource.envs`.
// Empty text means "no variables". Anything that is not a JSON object is rejected.
export function parseEnvs(text: string): { envs: ResourceEnvs } | { error: string } {
    if (!text.trim()) return { envs: {} };
    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch (error) {
        return { error: error instanceof Error ? error.message : 'Invalid JSON' };
    }
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { error: 'Must be a JSON object of key/value pairs' };
    }
    return { envs: parsed as ResourceEnvs };
}
