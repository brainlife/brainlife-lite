import { Accordion, AccordionSummary, Typography, AccordionDetails, Box, Link, Paper } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { buildPipelineModalSearch } from '@/features/ProjectProcessingPipeline/hooks/usePipelineModalNavigation';
import { IAutomationRuleStatus } from '../hooks/useAutomationStatus';
import { PieChart } from '@mui/x-charts/PieChart';
import { useMemo } from 'react';

function RulePieChart({ status }: { status: IAutomationRuleStatus }) {
    const countsList = useMemo(() => {
        const counts = status.counts;
        const pieData: {
            id: string;
            value: number;
            label: string;
            color: string;
        }[] = [];

        if (counts.archived) {
            pieData.push({ id: 'archived', value: counts.archived, label: 'Archived', color: '#4caf50' });
        }
        if (counts.failed) {
            pieData.push({ id: 'failed', value: counts.failed, label: 'Failed', color: '#f44336' });
        }
        if (counts.running) {
            pieData.push({ id: 'running', value: counts.running, label: 'Running', color: '#2196f3' });
        }
        if (counts.finished) {
            pieData.push({ id: 'finished', value: counts.finished, label: 'Finished', color: '#4caf50' });
        }
        if (counts.requested) {
            pieData.push({ id: 'requested', value: counts.requested, label: 'Requested', color: '#ff9800' });
        }
        if (counts.waiting) {
            pieData.push({ id: 'waiting', value: counts.waiting, label: 'Waiting', color: '#9e9e9e' });
        }
        if (counts.stopped) {
            pieData.push({ id: 'stopped', value: counts.stopped, label: 'Stopped', color: '#757575' });
        }

        if (pieData.length === 0) return [];

        return pieData;
    }, [status]);

    return (
        <PieChart
            width={50}
            height={50}
            hideLegend
            localeText={{
                noData: '--',
            }}
            series={[
                {
                    data: countsList,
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
    );
}

function CardAutomationsListItem({ status }: { status: IAutomationRuleStatus }) {
    if (status.children) {
        return (
            <Box>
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
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    width: '100%',
                                }}
                            >
                                <Typography variant="body1">
                                    {status.name} ({status.children.length})
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ fontSize: '12px' }}
                                    whiteSpace="nowrap"
                                >
                                    Updated:{' '}
                                    {status.lastUpdated ? new Date(status.lastUpdated).toLocaleDateString() : ''}
                                </Typography>
                            </Box>
                            <Link
                                component={RouterLink}
                                to={`/projects/${status.projectId}`}
                                underline="hover"
                                variant="body2"
                                sx={{ fontSize: '12px', color: 'grey' }}
                            >
                                {status.projectName}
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
                            {status.children.map((rule) => (
                                <Box key={rule.ruleId} mb={2} px={1} sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Box sx={{ mr: 2 }}>
                                        <RulePieChart status={rule} />
                                    </Box>
                                    <Box>
                                        <Link
                                            component={RouterLink}
                                            to={`/projects/${rule.projectId}/processing/pipeline${buildPipelineModalSearch(rule.ruleId || '')}`}
                                            underline="hover"
                                            variant="body2"
                                            fontWeight="bold"
                                        >
                                            {rule.name}
                                        </Link>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ fontSize: '12px' }}
                                            whiteSpace="nowrap"
                                        >
                                            Updated:{' '}
                                            {status.lastUpdated
                                                ? new Date(status.lastUpdated).toLocaleDateString()
                                                : ''}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </AccordionDetails>
                </Accordion>
            </Box>
        );
    }

    return (
        <Paper
            key={status.ruleId}
            variant="outlined"
            sx={{ mb: 2, px: 3, py: 1, display: 'flex', alignItems: 'center' }}
        >
            <Box sx={{ mr: 2 }}>
                <RulePieChart status={status} />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <Link
                        component={RouterLink}
                        to={`/projects/${status.projectId}/processing/pipeline${buildPipelineModalSearch(status.ruleId || '')}`}
                        underline="hover"
                        variant="body1"
                        fontWeight="bold"
                        sx={{ cursor: 'pointer' }}
                    >
                        {status.name}
                    </Link>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                        Updated: {status.lastUpdated ? new Date(status.lastUpdated).toLocaleDateString() : ''}
                    </Typography>
                </Box>
                <Link
                    component={RouterLink}
                    to={`/projects/${status.projectId}`}
                    gutterBottom
                    underline="hover"
                    variant="body2"
                    sx={{ fontSize: '12px', color: 'grey', cursor: 'pointer' }}
                >
                    {status.projectName}
                </Link>
            </Box>
        </Paper>
    );
}

export default CardAutomationsListItem;
