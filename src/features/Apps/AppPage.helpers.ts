import { IAppMonthlyUsage } from '@/domains/app/appQueries';

/** CSV with a header row: month,runs,users */
export function toMonthlyUsageCsv(months: IAppMonthlyUsage[]): string {
    return (
        ['month,runs,users', ...months.map(({ month, runs, users }) => `${month},${runs},${users}`)].join('\n') + '\n'
    );
}

function smooth(values: number[]): number[] {
    const weights = [1, 2, 3, 2, 1];
    return values.map((_, index) => {
        let sum = 0;
        let weight = 0;
        weights.forEach((w, offset) => {
            const value = values[index + offset - 2];
            if (value === undefined) return;
            sum += value * w;
            weight += w;
        });
        return sum / weight;
    });
}

/**
 * SVG path for a vertical violin: newest value at the top, oldest at the bottom, half-width proportional
 * to the (5-month smoothed) value. Points are joined with Catmull-Rom curves so the outline is smooth.
 */
export function getViolinPath(rawValues: number[], width: number, height: number): string {
    // smoothed over 5 months for the outline only; readouts use the exact monthly values
    const values = smooth(rawValues);
    const max = Math.max(0, ...values);
    if (values.length === 0 || max === 0) return '';
    const center = width / 2;
    const step = values.length > 1 ? height / (values.length - 1) : 0;
    // top (newest) to bottom (oldest)
    const right = values.map((value, index) => ({
        x: center + (value / max) * center,
        y: (values.length - 1 - index) * step,
    }));
    right.reverse();
    const left = [...right].reverse().map((point) => ({ x: 2 * center - point.x, y: point.y }));
    const points = [{ x: center, y: 0 }, ...right, { x: center, y: height }, ...left, { x: center, y: 0 }];

    const round = (value: number) => Math.round(value * 100) / 100;
    // keep control points inside the box so the curve never overshoots the peak
    const clampX = (value: number) => Math.min(width, Math.max(0, value));
    let path = `M${round(points[0].x)},${round(points[0].y)}`;
    for (let index = 0; index < points.length - 1; index += 1) {
        const p0 = points[Math.max(0, index - 1)];
        const p1 = points[index];
        const p2 = points[index + 1];
        const p3 = points[Math.min(points.length - 1, index + 2)];
        const c1 = { x: clampX(p1.x + (p2.x - p0.x) / 6), y: p1.y + (p2.y - p0.y) / 6 };
        const c2 = { x: clampX(p2.x - (p3.x - p1.x) / 6), y: p2.y - (p3.y - p1.y) / 6 };
        path += ` C${round(c1.x)},${round(c1.y)} ${round(c2.x)},${round(c2.y)} ${round(p2.x)},${round(p2.y)}`;
    }
    return `${path} Z`;
}
