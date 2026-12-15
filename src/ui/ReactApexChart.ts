import { ComponentType } from 'react';
import ReactApexChartImport, { Props } from 'react-apexcharts';

// The CommonJS package can arrive as its component or as { default: component }
// depending on the bundler's default-import interop mode.
const chartModule = ReactApexChartImport as ComponentType<Props> | { default: ComponentType<Props> };
const ReactApexChart = 'default' in chartModule ? chartModule.default : chartModule;

export default ReactApexChart;
