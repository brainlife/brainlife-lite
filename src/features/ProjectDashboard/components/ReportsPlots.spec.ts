import { describe, expect, it } from 'vitest';
import type { ReportCell, ReportGroup } from '../hooks/useReports';
import { reportsStrip, STRIP_WIDTH, stripIndex } from './ReportsPlots';

const cell = (subject: string, hasReport: boolean, group = 'all'): ReportCell => ({
    subject,
    hasReport,
    datasetId: hasReport ? `d-${subject}` : null,
    date: hasReport ? '2024-01-02' : null,
    session: null,
    group,
});
const cellsOf = (count: number) => Array.from({ length: count }, (_, i) => cell(`s${i}`, true));
const groups: ReportGroup[] = [
    { group: 'control', color: '#111111' },
    { group: 'patient', color: '#222222' },
] as ReportGroup[];

describe('reportsStrip', () => {
    it('wraps rows at the strip width and pads the last row with empty cells', () => {
        const strip = reportsStrip(cellsOf(STRIP_WIDTH + 3), [], '#eeeeee');
        const heatmap = strip.data[0] as unknown as { z: (number | null)[][]; text: string[][] };
        expect(strip.width).toBe(STRIP_WIDTH);
        expect(heatmap.z).toHaveLength(2);
        expect(heatmap.z[1].slice(0, 3)).toEqual([1, 1, 1]);
        expect(heatmap.z[1].slice(3)).toEqual(Array(STRIP_WIDTH - 3).fill(null));
        expect(heatmap.text[1].slice(3)).toEqual(Array(STRIP_WIDTH - 3).fill(''));
        expect(strip.height).toBe(2 * 22 + 10);
    });

    it('shrinks to the subject count when there are few subjects', () => {
        const strip = reportsStrip(cellsOf(4), [], '#eeeeee');
        expect(strip.width).toBe(4);
        expect((strip.data[0] as unknown as { z: unknown[][] }).z).toHaveLength(1);
    });

    it('levels: 0 for no report, 1-based group index for a report', () => {
        const strip = reportsStrip(
            [cell('a', true, 'control'), cell('b', true, 'patient'), cell('c', false, 'control')],
            groups,
            '#eeeeee'
        );
        const heatmap = strip.data[0] as unknown as { z: number[][]; text: string[][] };
        expect(heatmap.z[0]).toEqual([1, 2, 0]);
        expect(heatmap.text[0]).toEqual(['a — 2024-01-02', 'b — 2024-01-02', 'c — no report']);
    });

    it('builds a stepped colorscale with a flat stop pair per colour', () => {
        const strip = reportsStrip(cellsOf(2), groups, '#eeeeee');
        const heatmap = strip.data[0] as unknown as { colorscale: [number, string][]; zmax: number };
        expect(heatmap.zmax).toBe(2);
        expect(heatmap.colorscale).toEqual([
            [0, '#eeeeee'],
            [0.5, '#eeeeee'],
            [0.5, '#111111'],
            [1, '#111111'],
            [1, '#222222'],
            [1, '#222222'],
        ]);
    });
});

describe('stripIndex', () => {
    it('maps a clicked cell to its index in the subject list', () => {
        expect(stripIndex(0, 0, STRIP_WIDTH)).toBe(0);
        expect(stripIndex(7, 0, STRIP_WIDTH)).toBe(7);
        expect(stripIndex(2, 1, STRIP_WIDTH)).toBe(STRIP_WIDTH + 2);
    });

    it('gives an index past the last subject for a gap cell', () => {
        const total = STRIP_WIDTH + 3;
        expect(stripIndex(10, 1, STRIP_WIDTH)).toBeGreaterThanOrEqual(total);
    });
});
