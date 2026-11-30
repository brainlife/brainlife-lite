import { render } from '@testing-library/react';
import { Props } from 'react-apexcharts';
import DonutChart, { IDonutChartSegment } from './DonutChart';

const mocks = vi.hoisted(() => ({ chart: vi.fn<(props: Props) => null>(() => null) }));
vi.mock('@/components/ReactApexChart', () => ({ default: mocks.chart }));

const segments: IDonutChartSegment[] = [
    { label: 'Finished', value: 4, color: '#28a745' },
    { label: 'Running', value: 2, color: '#007bff' },
];

beforeEach(() => mocks.chart.mockClear());

describe('DonutChart', () => {
    it('passes populated data and options to the chart on its first render', () => {
        render(<DonutChart segments={segments} width="80px" height="80px" />);

        expect(mocks.chart).toHaveBeenCalledOnce();
        expect(mocks.chart.mock.calls[0][0]).toMatchObject({
            series: [4, 2],
            options: {
                labels: ['Finished', 'Running'],
                colors: ['#28a745', '#007bff'],
                tooltip: { style: { fontSize: '12px' } },
                chart: { type: 'donut', sparkline: { enabled: true } },
                plotOptions: { pie: { donut: { size: '80%' } } },
            },
            type: 'donut',
            width: '80px',
            height: '80px',
        });
    });

    it('updates the chart immediately when segments or font size change', () => {
        const { rerender } = render(<DonutChart segments={segments} />);
        const updatedSegments = [{ label: 'Failed', value: 3, color: '#dc3545' }];

        rerender(<DonutChart segments={updatedSegments} fontSize="14px" />);

        expect(mocks.chart).toHaveBeenCalledTimes(2);
        expect(mocks.chart.mock.calls[1][0]).toMatchObject({
            series: [3],
            options: {
                labels: ['Failed'],
                colors: ['#dc3545'],
                tooltip: { style: { fontSize: '14px' } },
            },
        });
    });

    it('keeps options and series references stable on unrelated parent rerenders', () => {
        const { rerender } = render(<DonutChart segments={segments} width="80px" />);
        const initialProps = mocks.chart.mock.calls[0][0];

        rerender(<DonutChart segments={segments} width="100px" />);

        const updatedProps = mocks.chart.mock.calls[1][0];
        expect(updatedProps.options).toBe(initialProps.options);
        expect(updatedProps.series).toBe(initialProps.series);
        expect(updatedProps.width).toBe('100px');
    });

    it('renders an empty dataset once with the regular donut options', () => {
        render(<DonutChart segments={[]} />);

        expect(mocks.chart).toHaveBeenCalledOnce();
        expect(mocks.chart.mock.calls[0][0]).toMatchObject({
            series: [],
            options: { labels: [], colors: [], chart: { type: 'donut' } },
        });
    });
});
