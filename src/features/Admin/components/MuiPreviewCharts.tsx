import { Box, Stack, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { Gauge } from '@mui/x-charts/Gauge';
import { LineChart } from '@mui/x-charts/LineChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { RadarChart } from '@mui/x-charts/RadarChart';
import { ScatterChart } from '@mui/x-charts/ScatterChart';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const sparkData = [1, 4, 2, 5, 7, 2, 4, 6];

function MuiPreviewCharts() {
    return (
        <MuiPreviewSection id="charts" title="Charts">
            <MuiPreviewLabel>BarChart</MuiPreviewLabel>
            <BarChart
                height={280}
                xAxis={[{ scaleType: 'band', data: ['A', 'B', 'C', 'D'] }]}
                series={[
                    { data: [4, 3, 5, 2], label: 'Series 1' },
                    { data: [1, 6, 3, 8], label: 'Series 2' },
                ]}
            />
            <MuiPreviewLabel>horizontal</MuiPreviewLabel>
            <BarChart
                height={280}
                layout="horizontal"
                yAxis={[{ scaleType: 'band', data: ['A', 'B', 'C', 'D'] }]}
                series={[{ data: [4, 3, 5, 2], label: 'Horizontal' }]}
            />

            <MuiPreviewLabel>LineChart</MuiPreviewLabel>
            <LineChart
                height={280}
                xAxis={[{ data: [1, 2, 3, 5, 8, 10] }]}
                series={[
                    { data: [2, 5.5, 2, 8.5, 1.5, 5], label: 'Line' },
                    { data: [5, 2, 6, 3, 7, 4], label: 'Area', area: true },
                ]}
            />

            <MuiPreviewLabel>PieChart</MuiPreviewLabel>
            <PieChart
                height={280}
                series={[
                    {
                        data: [
                            { id: 0, value: 10, label: 'A' },
                            { id: 1, value: 15, label: 'B' },
                            { id: 2, value: 20, label: 'C' },
                        ],
                    },
                ]}
            />

            <MuiPreviewLabel>ScatterChart</MuiPreviewLabel>
            <ScatterChart
                height={280}
                series={[
                    {
                        label: 'Points',
                        data: [
                            { x: 1, y: 2, id: 1 },
                            { x: 2, y: 5.5, id: 2 },
                            { x: 3, y: 2, id: 3 },
                            { x: 4, y: 8, id: 4 },
                            { x: 5, y: 1.5, id: 5 },
                        ],
                    },
                ]}
            />

            <MuiPreviewLabel>RadarChart</MuiPreviewLabel>
            <RadarChart
                height={320}
                series={[
                    { label: 'Series 1', data: [120, 98, 86, 99, 85, 65] },
                    { label: 'Series 2', data: [80, 90, 110, 70, 95, 100] },
                ]}
                radar={{ metrics: ['Math', 'Chinese', 'English', 'Geography', 'Physics', 'History'] }}
            />

            <MuiPreviewLabel>Gauge</MuiPreviewLabel>
            <MuiPreviewRow>
                <Gauge width={180} height={180} value={72} />
                <Gauge width={180} height={180} value={30} startAngle={-110} endAngle={110} />
            </MuiPreviewRow>

            <MuiPreviewLabel>SparkLineChart</MuiPreviewLabel>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                <Box>
                    <Typography variant="caption">line</Typography>
                    <SparkLineChart data={sparkData} height={64} width={180} />
                </Box>
                <Box>
                    <Typography variant="caption">area</Typography>
                    <SparkLineChart data={sparkData} height={64} width={180} area />
                </Box>
                <Box>
                    <Typography variant="caption">bar</Typography>
                    <SparkLineChart plotType="bar" data={sparkData} height={64} width={180} />
                </Box>
            </Stack>
        </MuiPreviewSection>
    );
}

export default MuiPreviewCharts;
