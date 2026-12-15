// Hex values, not color names: the app theme puts MUI's blue, green and orange color sets in the palette, so sx would
// read a name as a palette entry instead of a CSS color. These equal the CSS keywords blue, green, orange and grey.
export function getConfigValueColor(value: unknown): string | undefined {
    if (value === '' || value === undefined || value === null) return '#808080';
    if (typeof value === 'boolean') return '#0000ff';
    if (typeof value === 'number') return '#008000';
    if (typeof value === 'string') return '#ffa500';
    return undefined;
}
