import { describe, expect, it } from 'vitest';
import { bands, type DashboardPanel } from '../ProjectDashboard.helpers';
import { panelPlot } from './CardParticipants.helpers';

const colors = { text: '#000', grid: '#ccc' };
const series = (label: string, values: number[], showPoints: boolean) => ({
    label,
    color: 'red',
    values,
    bands: bands(values),
    showPoints,
});
const types = (panel: DashboardPanel) => panelPlot(panel, colors).data.map((trace) => trace.type);

describe('panelPlot', () => {
    it('draws an ungrouped numeric column as a histogram', () => {
        const panel: DashboardPanel = {
            kind: 'numeric',
            column: 'age',
            grouped: false,
            n: 3,
            missing: 0,
            series: [series('all', [1, 2, 3], true)],
        };
        expect(types(panel)).toEqual(['histogram']);
        expect(panelPlot(panel, colors).layout.xaxis?.title).toMatchObject({ text: 'age (n=3)' });
    });

    it('draws a small group as points with ±2 SD and median ±1 SD on top, a large group as the bands only', () => {
        const panel: DashboardPanel = {
            kind: 'numeric',
            column: 'age',
            grouped: true,
            n: 5,
            missing: 0,
            series: [series('small', [1, 2, 3], true), series('large', [4, 5], false)],
        };
        expect(types(panel)).toEqual(['box', 'scatter', 'scatter', 'scatter', 'scatter']);
        const [, twoSd, oneSd] = panelPlot(panel, colors).data as { error_y: { array: number[] } }[];
        expect(twoSd.error_y.array).toEqual([2]);
        expect(oneSd.error_y.array).toEqual([1]);
    });

    it('draws a categorical column as bars stacked by group', () => {
        const panel: DashboardPanel = {
            kind: 'categorical',
            column: 'sex',
            grouped: true,
            n: 3,
            missing: 0,
            levels: ['F', 'M'],
            series: [
                { label: 'patient', color: 'red', counts: [2, 0] },
                { label: 'control', color: 'blue', counts: [0, 1] },
            ],
        };
        const plot = panelPlot(panel, colors);
        expect(types(panel)).toEqual(['bar', 'bar']);
        expect(plot.layout.barmode).toBe('stack');
    });
});
