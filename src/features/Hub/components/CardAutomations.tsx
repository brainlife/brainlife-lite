import { BotIcon, ChevronDown } from 'lucide-react';
import DashboardCard from './Card';
import { Accordion, AccordionDetails, AccordionSummary, Box, Link, Paper, Typography } from '@mui/material';
import { ETaskStatus } from '@/models/Instance.model';
import { getColorForTaskStatus } from '@/hooks/useTaskStatusColor';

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
                    my: 1,
                    overflowY: 'auto',
                    pr: 1,
                }}
                className="sleek-scrollbar"
            >
                <Accordion sx={{ mb: 1 }} disableGutters elevation={0} variant="outlined" defaultExpanded>
                    <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                width: '100%',
                            }}
                        >
                            <Typography variant="body2">Resample T1w in DWI space</Typography>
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
                        <Box mb={0.5}>
                            <Link
                                component={Typography}
                                underline="hover"
                                variant="body2"
                                fontWeight="bold"
                                gutterBottom
                                sx={{ cursor: 'pointer' }}
                            >
                                Apply transformations to T1w
                            </Link>
                            <StackedProgressBar
                                counts={{
                                    [ETaskStatus.FINISHED]: 10,
                                    [ETaskStatus.RUNNING]: 5,
                                    [ETaskStatus.FAILED]: 2,
                                    [ETaskStatus.REQUESTED]: 3,
                                    [ETaskStatus.STOPPED]: 0,
                                    Archived: 23,
                                }}
                            />

                            <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    sx={{ fontSize: '10px', cursor: 'pointer' }}
                                >
                                    Waiting: 10
                                </Link>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    sx={{ fontSize: '10px', cursor: 'pointer' }}
                                >
                                    Running: 5
                                </Link>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    sx={{ fontSize: '10px', cursor: 'pointer' }}
                                >
                                    Archived: 2
                                </Link>
                            </Box>
                        </Box>
                        <Box mb={0.5}>
                            <Link
                                component={Typography}
                                underline="hover"
                                variant="body2"
                                fontWeight="bold"
                                gutterBottom
                                sx={{ cursor: 'pointer' }}
                            >
                                DBB_preprocessing_t1w
                            </Link>
                            <StackedProgressBar
                                counts={{
                                    [ETaskStatus.WAITING]: 203,
                                    [ETaskStatus.FINISHED]: 1,
                                    [ETaskStatus.RUNNING]: 50,
                                    [ETaskStatus.FAILED]: 9,
                                    [ETaskStatus.REQUESTED]: 4,
                                    [ETaskStatus.STOPPED]: 0,
                                    Archived: 400,
                                }}
                            />

                            <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    sx={{ fontSize: '10px', cursor: 'pointer' }}
                                >
                                    Waiting: 14
                                </Link>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    sx={{ fontSize: '10px', cursor: 'pointer' }}
                                >
                                    Running: 1
                                </Link>
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    sx={{ fontSize: '10px', cursor: 'pointer' }}
                                >
                                    Archived: 3
                                </Link>
                            </Box>
                        </Box>
                    </AccordionDetails>
                </Accordion>
                <Paper variant="outlined" sx={{ mb: 1, px: 2, py: 1 }}>
                    <Link
                        component={Typography}
                        underline="hover"
                        variant="body2"
                        fontWeight="bold"
                        gutterBottom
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
                    <StackedProgressBar
                        counts={{
                            [ETaskStatus.FINISHED]: 10,
                            [ETaskStatus.RUNNING]: 5,
                            [ETaskStatus.FAILED]: 2,
                            [ETaskStatus.REQUESTED]: 3,
                            [ETaskStatus.STOPPED]: 0,
                            Archived: 23,
                        }}
                    />

                    <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '10px', cursor: 'pointer' }}
                        >
                            Waiting: 100
                        </Link>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '10px', cursor: 'pointer' }}
                        >
                            Running: 5
                        </Link>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '10px', cursor: 'pointer' }}
                        >
                            Archived: 2
                        </Link>
                    </Box>
                </Paper>
                <Paper variant="outlined" sx={{ mb: 1, px: 2, py: 1 }}>
                    <Link
                        component={Typography}
                        underline="hover"
                        variant="body2"
                        fontWeight="bold"
                        gutterBottom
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

                    <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '10px', cursor: 'pointer' }}
                        >
                            Waiting: 100
                        </Link>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '10px', cursor: 'pointer' }}
                        >
                            Running: 5
                        </Link>
                        <Link
                            component={Typography}
                            underline="hover"
                            variant="body2"
                            sx={{ fontSize: '10px', cursor: 'pointer' }}
                        >
                            Archived: 2
                        </Link>
                    </Box>
                </Paper>
            </Box>
        </DashboardCard>
    );
}

export default CardAutomations;
