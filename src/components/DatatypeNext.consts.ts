export const CHIP_STYLES = {
    sm: { fontSize: 10, padding: 4, margin: 3 },
    md: { fontSize: 10, padding: 5, margin: 4 },
    lg: { fontSize: 13, padding: 6, margin: 5 },
    xl: { fontSize: 15, padding: 7, margin: 6 },
} as const;

export type ChipStyle = (typeof CHIP_STYLES)[keyof typeof CHIP_STYLES];

export const NAME_STYLES = {
    sm: { fontSize: 12, padding: 0 },
    md: { fontSize: 13, padding: 2 },
    lg: { fontSize: 16, padding: 3 },
    xl: { fontSize: 20, padding: 4 },
} as const;
