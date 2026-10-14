import { Accordion, AccordionSummary, Typography, AccordionDetails, Box, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { buildPipelinePath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { IAutomationRuleStatus } from '@/features/Hub/hooks/useAutomationStatus';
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
            width={44}
            height={44}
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
                    innerRadius: 10,
                    outerRadius: 22,
                    paddingAngle: 2,
                    cornerRadius: 1,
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
            <Accordion
                disableGutters
                elevation={0}
                defaultExpanded
                sx={{
                    mb: 1,
                    bgcolor: 'surfaceMuted',
                    borderRadius: 1,
                    overflow: 'hidden',
                    '&:before': { display: 'none' },
                }}
            >
                <AccordionSummary
                    expandIcon={<ChevronDown size={18} />}
                    sx={{
                        minHeight: 48,
                        px: 2,
                        bgcolor: 'transparent',
                        '&.Mui-expanded': { minHeight: 48 },
                        '&:hover': { bgcolor: 'transparent' },
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            gap: 1,
                            pr: 1,
                        }}
                    >
                        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <Typography variant="body2">
                                {status.name} ({status.children.length})
                            </Typography>
                            <Link
                                component={RouterLink}
                                to={`/projects/${status.projectId}`}
                                underline="hover"
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontSize: '12px' }}
                            >
                                {status.projectName}
                            </Link>
                        </Box>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ flexShrink: 0, letterSpacing: 0.5, fontWeight: 600 }}
                        >
                            GROUP
                        </Typography>
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 1.5, pt: 0, pb: 1.5 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                            gap: 1,
                        }}
                    >
                        {status.children.map((rule) => (
                            <Box
                                key={rule.ruleId}
                                component={RouterLink}
                                to={buildPipelinePath(rule.projectId || '', { ruleId: rule.ruleId || '' })}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'stretch',
                                    gap: 1,
                                    p: 1.5,
                                    bgcolor: 'background.paper',
                                    borderRadius: 1,
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    transition: 'box-shadow 0.15s ease',
                                    '&:hover': {
                                        boxShadow: 1,
                                    },
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                    <RulePieChart status={rule} />
                                </Box>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        textAlign: 'left',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        lineHeight: 1.3,
                                        wordBreak: 'break-word',
                                    }}
                                >
                                    {rule.name}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    }

    return (
        <Box
            key={status.ruleId}
            sx={{
                mb: 1,
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'grey.100',
                borderRadius: 1,
            }}
        >
            <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                <Link
                    component={RouterLink}
                    to={buildPipelinePath(status.projectId || '', { ruleId: status.ruleId || '' })}
                    underline="hover"
                    variant="body2"
                    sx={{ cursor: 'pointer' }}
                    className="line-clamp-1"
                >
                    {status.name}
                </Link>
                <Link
                    component={RouterLink}
                    to={`/projects/${status.projectId}`}
                    underline="hover"
                    color="text.secondary"
                    variant="caption"
                    sx={{ fontSize: '12px', color: 'grey', cursor: 'pointer' }}
                >
                    {status.projectName}
                </Link>
                <Typography variant="caption" color="text.secondary">
                    Updated: {status.lastUpdated ? new Date(status.lastUpdated).toLocaleDateString() : ''}
                </Typography>
            </Box>
            <Box sx={{ ml: 2, flexShrink: 0 }}>
                <RulePieChart status={status} />
            </Box>
        </Box>
    );
}

export default CardAutomationsListItem;
