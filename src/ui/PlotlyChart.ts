import PlotlyChartImport from 'react-plotly.js';

// CommonJS interop can expose the chart directly or wrap it in a default export.
const chartModule = PlotlyChartImport as typeof PlotlyChartImport | { default: typeof PlotlyChartImport };
const PlotlyChart = 'default' in chartModule ? chartModule.default : chartModule;

export default PlotlyChart;
