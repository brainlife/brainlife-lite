import { BotIcon, ChevronDown } from 'lucide-react';
import DashboardCard from './Card';
import { Accordion, AccordionDetails, AccordionSummary, Box, Link, Paper, Typography } from '@mui/material';
import { ETaskStatus } from '@/models/Instance.model';
import { getColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { PieChart } from '@mui/x-charts/PieChart';

function StackedProgressBar({ counts }: { counts: Record<string, number> }) {
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return (
        <Box
            sx={{
                display: 'flex',
                height: 10,
                borderRadius: 5,
                overflow: 'hidden',
                backgroundColor: 'rgba(0,0,0,0.05)',
            }}
        >
            {(Object.keys(counts) as Array<keyof typeof counts>).map((key) => {
                const v = counts[key];
                if (!v) return null;

                const taskColor = getColorForTaskStatus(key as ETaskStatus);

                return (
                    <Box
                        key={key}
                        sx={{
                            flex: v / total,
                            bgcolor: taskColor,
                        }}
                        title={`${key}: ${v}`}
                    />
                );
            })}
        </Box>
    );
}

function CardAutomations() {
    return (
        <DashboardCard title="Automation Status" titleIcon={<BotIcon size={20} />}>
            <Box
                sx={{
                    my: 2,
                    overflowY: 'auto',
                    px: 2,
                }}
                className="sleek-scrollbar"
            >
                <Accordion sx={{ mb: 2 }} disableGutters variant="elevation" elevation={0} defaultExpanded>
                    <AccordionSummary expandIcon={<ChevronDown size={18} />} sx={{ bgcolor: 'grey.100' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                width: '100%',
                                px: 1,
                            }}
                        >
                            <Typography variant="body1">Resample T1w in DWI space</Typography>
                            <Link
                                component={Typography}
                                underline="hover"
                                variant="body2"
                                sx={{ fontSize: '12px', color: 'grey' }}
                            >
                                NKI
                            </Link>
                        </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                                gap: 2,
                            }}
                        >
                            {[
                                'Apply transformations to T1w',
                                'DBB_preprocessing_t1w',
                                'Freesurfer 7.3.2',
                                'DWI-to-Anatomical MRI Registration',
                            ].map((name) => (
                                <Box key={name} mb={2} px={1} sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Box sx={{ mr: 2 }}>
                                        <PieChart
                                            width={50}
                                            height={50}
                                            hideLegend
                                            onItemClick={(_event, _chart, item) => {
                                                console.log(item);
                                            }}
                                            series={[
                                                {
                                                    data: [
                                                        {
                                                            id: 0,
                                                            value: Math.floor(Math.random() * 100),
                                                            label: 'Archived',
                                                            color: 'green',
                                                        },
                                                        {
                                                            id: 1,
                                                            value: Math.floor(Math.random() * 100),
                                                            label: 'Failed',
                                                            color: 'red',
                                                        },
                                                        {
                                                            id: 2,
                                                            value: Math.floor(Math.random() * 100),
                                                            label: 'Running',
                                                            color: 'blue',
                                                        },
                                                    ],
                                                    highlightScope: {
                                                        highlight: 'item',
                                                        fade: 'global',
                                                    },
                                                    innerRadius: 15,
                                                    outerRadius: 25,
                                                    paddingAngle: 6,
                                                    cornerRadius: 2,
                                                    startAngle: -90,
                                                    endAngle: 270,
                                                    cx: '50%',
                                                    cy: '50%',
                                                },
                                            ]}
                                        />
                                    </Box>
                                    <Link
                                        component={Typography}
                                        underline="hover"
                                        variant="body2"
                                        fontWeight="bold"
                                        gutterBottom
                                        sx={{ cursor: 'pointer', fontSize: '12px' }}
                                    >
                                        {name}
                                    </Link>
                                </Box>
                            ))}
                        </Box>
                    </AccordionDetails>
                </Accordion>
                <Paper variant="outlined" sx={{ mb: 2, px: 3, py: 1, display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ mr: 2 }}>
                        <PieChart
                            width={50}
                            height={50}
                            hideLegend
                            onItemClick={(_event, _chart, item) => {
                                console.log(item);
                            }}
                            series={[
                                {
                                    data: [
                                        { id: 0, value: 100, label: 'Archived', color: 'green' },
                                        { id: 1, value: 12, label: 'Failed', color: 'red' },
                                        { id: 2, value: 10, label: 'Running', color: 'blue' },
                                    ],
                                    highlightScope: {
                                        highlight: 'item',
                                        fade: 'global',
                                    },
                                    innerRadius: 15,
                                    outerRadius: 25,
                                    paddingAngle: 6,
                                    cornerRadius: 2,
                                    startAngle: -90,
                                    endAngle: 270,
                                    cx: '50%',
                                    cy: '50%',
                                },
                            ]}
                        />
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            fontWeight="bold"
                            sx={{ cursor: 'pointer' }}
                        >
                            DWI-to-Anatomical MRI Registration
                        </Link>
                        <Link
                            component={Typography}
                            gutterBottom
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '12px', color: 'grey', cursor: 'pointer' }}
                        >
                            O3D
                        </Link>
                    </Box>
                    {/* <StackedProgressBar
                        counts={{
                            [ETaskStatus.FINISHED]: 10,
                            [ETaskStatus.RUNNING]: 5,
                            [ETaskStatus.FAILED]: 2,
                            [ETaskStatus.REQUESTED]: 3,
                            [ETaskStatus.STOPPED]: 0,
                            Archived: 23,
                        }}
                    /> */}
                </Paper>
                <Paper variant="outlined" sx={{ mb: 2, px: 3, py: 1, display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ mr: 2 }}>
                        <PieChart
                            width={50}
                            height={50}
                            hideLegend
                            onItemClick={(_event, _chart, item) => {
                                console.log(item);
                            }}
                            series={[
                                {
                                    data: [
                                        { id: 0, value: 7, label: 'Archived', color: 'green' },
                                        { id: 1, value: 24, label: 'Failed', color: 'red' },
                                        { id: 2, value: 18, label: 'Running', color: 'blue' },
                                    ],
                                    highlightScope: {
                                        highlight: 'item',
                                        fade: 'series',
                                    },
                                    innerRadius: 15,
                                    outerRadius: 25,
                                    paddingAngle: 6,
                                    cornerRadius: 2,
                                    startAngle: -90,
                                    endAngle: 270,
                                    cx: '50%',
                                    cy: '50%',
                                },
                            ]}
                        />
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            fontWeight="bold"
                            sx={{ cursor: 'pointer' }}
                        >
                            Freesurfer 7.3.2
                        </Link>
                        <Link
                            component={Typography}
                            gutterBottom
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '12px', color: 'grey', cursor: 'pointer' }}
                        >
                            A dorso-ventral attention network in the human brain
                        </Link>
                    </Box>
                    <StackedProgressBar
                        counts={{
                            [ETaskStatus.FINISHED]: 100,
                            [ETaskStatus.RUNNING]: 5,
                            [ETaskStatus.FAILED]: 2,
                            [ETaskStatus.REQUESTED]: 10,
                            [ETaskStatus.STOPPED]: 0,
                            Archived: 100,
                        }}
                    />
                </Paper>
            </Box>
        </DashboardCard>
    );
}

export default CardAutomations;
