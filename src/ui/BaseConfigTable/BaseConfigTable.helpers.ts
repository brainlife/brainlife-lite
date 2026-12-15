export function getConfigValueColor(value: unknown): string | undefined {
    if (value === '' || value === undefined || value === null) return 'grey';
    if (typeof value === 'boolean') return 'blue';
    if (typeof value === 'number') return 'green';
    if (typeof value === 'string') return 'orange';
    return undefined;
}
