import { IResource } from '@/models/Resource.model';

const REQUIRED_SSH_CONFIG_FIELDS = [
    ['username', 'login node username'],
    ['hostname', 'login node hostname'],
    ['workdir', 'login node workdir'],
] as const;

const REQUIRED_AWS_CONFIG_FIELDS = [
    ['region', 'AWS region'],
    ['batch_queue', 'AWS job queue'],
    ['s3_bucket', 'AWS S3 bucket'],
    ['job_definition_name', 'AWS job definition'],
] as const;

export function getMissingConfigError(resource: IResource): string | null {
    const missingField =
        resource.resource_type === 'aws_batch'
            ? REQUIRED_AWS_CONFIG_FIELDS.find(([field]) => !resource.aws_config?.[field]?.trim())
            : REQUIRED_SSH_CONFIG_FIELDS.find(([field]) => !resource.config?.[field]?.trim());

    return missingField ? `Please enter the ${missingField[1]}` : null;
}

export function parseResourceEnv(text: string): { envs?: NonNullable<IResource['envs']>; error?: string } {
    if (!text.trim()) return { envs: {} };

    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch {
        return { error: 'ENV must be valid JSON' };
    }

    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { error: 'ENV must be a JSON object of key/value pairs' };
    }

    for (const [key, value] of Object.entries(parsed)) {
        if (!['string', 'number', 'boolean'].includes(typeof value)) {
            return { error: `ENV value for "${key}" must be a string, number, or boolean` };
        }
    }

    return { envs: parsed as NonNullable<IResource['envs']> };
}
