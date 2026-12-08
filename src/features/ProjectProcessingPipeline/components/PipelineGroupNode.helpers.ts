/** Blue-grey default when the group has no color — readable for dashed border + fill. */
export const DEFAULT_GROUP_FILL = '#546e7a';

export function resolveGroupColor(color: string | undefined): string {
    if (!color || color === 'inherit') return DEFAULT_GROUP_FILL;
    return color;
}
