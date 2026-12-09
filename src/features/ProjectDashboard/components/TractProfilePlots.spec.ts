import type { TractMeans, TractProfile } from '../hooks/useTractProfiles';
import { VALUE_SCALE, profileTraces, scaleColor, tractMeanTraces } from './TractProfilePlots';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- plotly Data is a wide union; tests read loose fields
type PlotTrace = Record<string, any>;

const band = { lo2: 0, lo1: 1, median: 2, hi1: 3, hi2: 4, n: 5 };

function numericProfile(): TractProfile {
    return {
        nodes: [0, 1],
        singleValue: false,
        kind: 'numeric',
        multipleRuns: 0,
        traces: [
            {
                group: 'all',
                color: '#112233',
                bands: [band, band],
                subjects: [
                    { subject: 's1', values: [1, 2], value: 10 },
                    { subject: 's2', values: [2, 3], value: 20 },
                ],
            },
        ],
    };
}

describe('scaleColor', () => {
    it('returns the scale end colours and clamps outside the range', () => {
        expect(scaleColor(0)).toBe('rgb(68,1,84)');
        expect(scaleColor(1)).toBe('rgb(253,231,37)');
        expect(scaleColor(-5)).toBe(scaleColor(0));
        expect(scaleColor(5)).toBe(scaleColor(1));
    });

    it('returns the middle stop colour at 0.5', () => {
        expect(VALUE_SCALE[1][1]).toBe('#21918c');
        expect(scaleColor(0.5)).toBe('rgb(33,145,140)');
    });
});

describe('profileTraces', () => {
    it('colours numeric subjects by value and adds a colourbar spanning the min and max', () => {
        const data = profileTraces(numericProfile(), { highlighted: null, highlightColor: '#000000' }) as PlotTrace[];
        const subjectLines = data.filter((d) => d.customdata);
        expect(subjectLines[0].line.color).toBe(scaleColor(0));
        expect(subjectLines[1].line.color).toBe(scaleColor(1));
        const colorbar = data[data.length - 1];
        expect(colorbar.marker).toMatchObject({ cmin: 10, cmax: 20, showscale: true });
    });

    it('omits the colourbar when asked', () => {
        const data = profileTraces(numericProfile(), {
            highlighted: null,
            highlightColor: '#000000',
            showColorbar: false,
        }) as PlotTrace[];
        expect(data.some((d) => d.marker?.showscale)).toBe(false);
    });

    it('draws the highlighted subject thicker in the highlight colour', () => {
        const data = profileTraces(numericProfile(), { highlighted: 's2', highlightColor: '#ff0000' }) as PlotTrace[];
        const marked = data.find((d) => d.customdata?.[0] === 's2');
        expect(marked?.line).toEqual({ color: '#ff0000', width: 3.5 });
    });

    it('names the median line with the largest group size', () => {
        const data = profileTraces(numericProfile(), { highlighted: null, highlightColor: '#000000' }) as PlotTrace[];
        expect(data.find((d) => d.name)?.name).toBe('all (n=5)');
    });
});

function categoricalMeans(kind: TractMeans['kind']): TractMeans {
    return {
        tracts: ['ifof', 'slf'],
        kind,
        multipleRuns: 0,
        groups: [
            {
                group: 'g',
                color: '#112233',
                showPoints: true,
                points: [
                    { subject: 's1', means: [0.1, 0.2], value: 3 },
                    { subject: 's2', means: [0.3, 0.4], value: 4 },
                ],
            },
        ],
    };
}

describe('tractMeanTraces', () => {
    const options = { highlighted: null, highlightColor: '#000000', tract: 'slf' };

    it('plots the chosen tract against the numeric value', () => {
        const { data, layout } = tractMeanTraces(categoricalMeans('numeric'), options);
        expect(data).toHaveLength(1);
        expect(data[0]).toMatchObject({ x: [3, 4], y: [0.2, 0.4] });
        expect(layout.yaxis?.title).toEqual({ text: 'slf mean' });
    });

    it('plots nothing for a tract missing from the summary', () => {
        const { data } = tractMeanTraces(categoricalMeans('numeric'), { ...options, tract: 'missing' });
        expect(data).toEqual([]);
    });

    it('builds one violin row per subject and tract for categorical groups', () => {
        const { data } = tractMeanTraces(categoricalMeans('categorical'), options);
        expect(data[0]).toMatchObject({
            type: 'violin',
            x: ['ifof', 'slf', 'ifof', 'slf'],
            y: [0.1, 0.2, 0.3, 0.4],
            name: 'g (n=2)',
        });
    });

    it('adds a highlighted marker trace for the highlighted subject', () => {
        const { data } = tractMeanTraces(categoricalMeans('categorical'), { ...options, highlighted: 's2' });
        expect(data).toHaveLength(2);
        expect(data[1]).toMatchObject({ type: 'scatter', name: 's2', y: [0.3, 0.4] });
    });
});
