import { Accordion, AccordionSummary, Typography, AccordionDetails, Box, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { buildPipelinePath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { IAutomationRuleStatus } from '@/features/Hub/hooks/useAutomationStatus';
import { getMuiPaletteColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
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

        const slices: { id: string; label: string; value?: number; status?: ETaskStatus }[] = [
            { id: 'archived', label: 'Archived', value: counts.archived },
            { id: 'failed', label: 'Failed', value: counts.failed, status: ETaskStatus.FAILED },
            { id: 'running', label: 'Running', value: counts.running, status: ETaskStatus.RUNNING },
            { id: 'finished', label: 'Finished', value: counts.finished, status: ETaskStatus.FINISHED },
            { id: 'requested', label: 'Requested', value: counts.requested, status: ETaskStatus.REQUESTED },
            { id: 'waiting', label: 'Waiting', value: counts.waiting, status: ETaskStatus.WAITING },
            { id: 'stopped', label: 'Stopped', value: counts.stopped, status: ETaskStatus.STOPPED },
        ];

        for (const slice of slices) {
            if (!slice.value) continue;
            const palette = slice.status ? getMuiPaletteColorForTaskStatus(slice.status) : 'success';
            pieData.push({
                id: slice.id,
                value: slice.value,
                label: slice.label,
                color: `var(--mui-palette-${palette}-main)`,
            });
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

function AutomationRuleRow({ status, nested = false }: { status: IAutomationRuleStatus; nested?: boolean }) {
    return (
        <Box
            sx={{
                mb: nested ? 0 : 1,
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                bgcolor: nested ? 'background.paper' : 'surfaceMuted',
                borderRadius: 1,
            }}
        >
            <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                <Link
                    component={RouterLink}
                    to={buildPipelinePath(status.projectId || '', { ruleId: status.ruleId || '' })}
                    underline="hover"
                    variant="body2"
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
                    sx={{ fontSize: '12px' }}
                    className="line-clamp-1"
                >
                    {status.projectName}
                </Link>
                <Typography variant="caption">
                    Updated: {status.lastUpdated ? new Date(status.lastUpdated).toLocaleDateString() : ''}
                </Typography>
            </Box>
            <Box sx={{ ml: 2, flexShrink: 0 }}>
                <RulePieChart status={status} />
            </Box>
        </Box>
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
                            <Typography variant="body2" className="line-clamp-1">
                                {status.name} ({status.children.length})
                            </Typography>
                            <Link
                                component={RouterLink}
                                to={`/projects/${status.projectId}`}
                                underline="hover"
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontSize: '12px' }}
                                className="line-clamp-1"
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
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {status.children.map((rule) => (
                            <AutomationRuleRow key={rule.ruleId} status={rule} nested />
                        ))}
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    }

    return <AutomationRuleRow status={status} />;
}

export default CardAutomationsListItem;
