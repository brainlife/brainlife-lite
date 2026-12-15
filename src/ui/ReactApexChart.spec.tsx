import { render, screen } from '@testing-library/react';
import { Props } from 'react-apexcharts';

describe('ReactApexChart', () => {
    afterEach(() => {
        vi.doUnmock('react-apexcharts');
        vi.resetModules();
    });

    it.each(['component', 'default export object'])('renders a %s import', async (importShape) => {
        function Chart({ type, width, height, series }: Props) {
            return (
                <div
                    role="img"
                    aria-label={`${type} chart`}
                    data-width={width}
                    data-height={height}
                    data-series-count={series?.length}
                />
            );
        }

        vi.doMock('react-apexcharts', () => ({
            default: importShape === 'component' ? Chart : { default: Chart },
        }));

        const { default: ReactApexChart } = await import('./ReactApexChart');
        render(<ReactApexChart type="donut" width="80px" height="80px" series={[2, 3]} />);

        const chart = screen.getByRole('img', { name: 'donut chart' });
        expect(chart).toHaveAttribute('data-width', '80px');
        expect(chart).toHaveAttribute('data-height', '80px');
        expect(chart).toHaveAttribute('data-series-count', '2');
    });
});
