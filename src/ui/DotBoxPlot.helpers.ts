export const PLOT_LEFT = 55;
export const PLOT_TOP = 24;
export const PLOT_BOTTOM = 230;
const PLOT_RIGHT_MARGIN = 12;
const MAX_BOX_WIDTH = 44;

export type DotBoxStats = {
    n: number;
    mean: number;
    q1: number;
    median: number;
    q3: number;
    lower: number;
    upper: number;
    points: { caseId: string; value: number }[];
};

// Scores run 0 to 1, so y maps the unit interval onto the plot's pixel range.
export function plotGeometry(width: number, columnCount: number) {
    const right = Math.max(PLOT_LEFT, width - PLOT_RIGHT_MARGIN);
    const slot = (right - PLOT_LEFT) / Math.max(columnCount, 1);
    return {
        right,
        slot,
        boxWidth: Math.min(MAX_BOX_WIDTH, slot * 0.4),
        y: (value: number) => PLOT_BOTTOM - value * (PLOT_BOTTOM - PLOT_TOP),
    };
}

// A box and whiskers need four scores; below that every dot is just a dot.
export function hasBox(stats: DotBoxStats) {
    return stats.n >= 4;
}

export function isOutlier(stats: DotBoxStats, value: number) {
    return hasBox(stats) && (value < stats.lower || value > stats.upper);
}

// Horizontal offset separates overlapping dots; it never changes the score.
export function dotOffset(index: number, count: number, boxWidth: number) {
    return count === 1 ? 0 : (((index * 0.61803398875) % 1) - 0.5) * boxWidth * 1.5;
}

export function meanDiamondPath(x: number, y: number) {
    return `M ${x} ${y - 6} L ${x + 5} ${y} L ${x} ${y + 6} L ${x - 5} ${y} Z`;
}
