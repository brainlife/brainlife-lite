import DonutChart, { IDonutChartSegment } from '@/components/DonutChart';
import { ENodeType, IPipelineAppNodeData, IPipelineNodeHandle } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import EditRuleModal from '@/features/ProjectProcessingPipeline/components/EditRuleModal';
import usePipelineSelection from '@/features/ProjectProcessingPipeline/hooks/usePipelineSelection';
import {
    APP_NODE_HEIGHT,
    APP_NODE_TITLE_HEIGHT,
    APP_NODE_WIDTH,
} from '@/features/ProjectProcessingPipeline/pipelineGraphToReactFlow';
import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetRuleLogByRuleId from '@/hooks/useGetRuleLog';
import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import {
    Box,
    Chip,
    Icon,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Skeleton,
    Tooltip,
    Typography,
} from '@mui/material';
import { useQueries, useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckIcon, Cog, Pencil, XIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

const DONUT_WIDTH = getWidth(ENodeType.TASK_OR_RULE);
const DONUT_HEIGHT = getHeight(ENodeType.TASK_OR_RULE);

function PipelineFlowchartAppNode(props: NodeProps<IPipelineAppNodeData>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { openRulePanel } = usePipelineSelection();
    const { id, data } = props;
    const navigate = useNavigate();
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.appId));
    const updateNodeInternals = useUpdateNodeInternals();
    // A node can represent several rules (same app deduplicated within a rule group)
    const ruleIds = useMemo(() => (data.ruleIds?.length ? data.ruleIds : [data.ruleId]), [data.ruleIds, data.ruleId]);
    const ruleResults = useQueries({ queries: ruleIds.map((ruleId) => ruleQueries.detail(ruleId)) });
    const rules = ruleResults.map((result) => result.data).filter((loadedRule): loadedRule is IRule => !!loadedRule);
    const rule = ruleResults[0]?.data ?? undefined;
    const ruleIsLoading = ruleResults.some((result) => result.isLoading);
    const anyRuleActive = rules.some((loadedRule) => loadedRule.active);
    const { data: ruleLog, isLoading: ruleLogIsLoading } = useGetRuleLogByRuleId(data.ruleId);
    const [tooltipOpen, setTooltipOpen] = useState(false);
    const [editRuleModalOpen, setEditRuleModalOpen] = useState(false);

    const handles = data.handles ?? [];

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app, data.handles]);

    const { numWaiting, numAmbiguous } = useMemo(() => {
        let numWaiting = 0;
        let numAmbiguous = 0;
        Object.entries(ruleLog?.groups || {}).forEach(([, value]) => {
            if (value.state === 'waiting') {
                numWaiting++;
            } else if (value.state === 'ambiguous') {
                numAmbiguous++;
            }
        });

        return {
            numWaiting,
            numAmbiguous,
        };
    }, [ruleLog]);

    // Aggregate task stats across every rule merged into this node
    const sumTaskStat = (getStat: (loadedRule: IRule) => number | undefined) =>
        rules.reduce((total, loadedRule) => total + (getStat(loadedRule) || 0), 0);
    const numReadyForProcessing = sumTaskStat((loadedRule) => loadedRule.stats?.tasks?.requested);
    const numProcessing =
        sumTaskStat((loadedRule) => loadedRule.stats?.tasks?.running) +
        sumTaskStat((loadedRule) => loadedRule.stats?.tasks?.running_sync);
    const numComplete = sumTaskStat((loadedRule) => loadedRule.stats?.tasks?.finished);
    const statsAsList: IDonutChartSegment[] = [
        {
            label: 'Complete',
            value: numComplete,
            color: '#28a745',
        },
        {
            label: 'Processing/Ready For Processing',
            value: numProcessing,
            color: '#007bff',
        },
        {
            label: 'Requested',
            value: numReadyForProcessing,
            color: '#50bfff',
        },
        {
            label: 'Error',
            value: sumTaskStat((loadedRule) => loadedRule.stats?.tasks?.failed),
            color: '#dc3545',
        },
        {
            label: 'Waiting',
            value: numWaiting,
            color: 'grey.100',
        },
        {
            label: 'Ambiguous',
            value: numAmbiguous,
            color: 'var(--mui-palette-warning-main)',
        },
    ];

    const renderHandles = (nodeHandles: IPipelineNodeHandle[]) =>
        nodeHandles.map((handle) => (
            <Handle
                key={handle.id}
                id={handle.id}
                type={handle.type}
                position={handle.type === 'target' ? Position.Left : Position.Right}
                style={{ top: handle.top, zIndex: 999 }}
            />
        ));

    if (isError) {
        return (
            <Box
                sx={{
                    width: APP_NODE_WIDTH,
                    height: APP_NODE_HEIGHT,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                }}
            >
                {renderHandles(handles)}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: DONUT_WIDTH,
                        height: DONUT_HEIGHT,
                        borderRadius: '50%',
                        backgroundColor: 'error',
                        color: 'white',
                    }}
                    className="playground-task-node-container"
                >
                    <Box position="absolute">
                        <Icon sx={{ fontSize: '5rem' }}>
                            <AlertTriangle />
                        </Icon>
                    </Box>
                </Box>
            </Box>
        );
    }

    if (isLoading || !rule || ruleLogIsLoading || ruleIsLoading) {
        return (
            <Box
                sx={{
                    width: APP_NODE_WIDTH,
                    height: APP_NODE_HEIGHT,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                }}
            >
                {renderHandles(handles)}
                <Box sx={{ height: APP_NODE_TITLE_HEIGHT, width: '100%' }} />
                <Box sx={{ position: 'relative', width: DONUT_WIDTH, height: DONUT_HEIGHT }}>
                    <Skeleton variant="circular" width={DONUT_WIDTH} height={DONUT_HEIGHT} />
                </Box>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: APP_NODE_WIDTH,
                height: APP_NODE_HEIGHT,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                boxSizing: 'border-box',
            }}
        >
            {renderHandles(handles)}
            <Box
                sx={{
                    height: APP_NODE_TITLE_HEIGHT,
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    px: 1,
                    flexShrink: 0,
                    position: 'relative',
                }}
            >
                <Typography
                    fontSize="1.65rem"
                    lineHeight={1}
                    textAlign="center"
                    sx={{
                        opacity: anyRuleActive ? 1 : 0.5,
                        marginBottom: 2,
                        color: anyRuleActive ? 'inherit' : 'text.secondary',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        wordBreak: 'break-word',
                    }}
                >
                    {app?.name || ''}
                </Typography>
                {ruleIds.length > 1 && (
                    <Tooltip title={`${ruleIds.length} automations use this app`} arrow>
                        <Chip
                            label={`×${ruleIds.length}`}
                            color="primary"
                            sx={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                zIndex: 20,
                                height: 28,
                                fontSize: '0.95rem',
                            }}
                        />
                    </Tooltip>
                )}
            </Box>

            <Box sx={{ position: 'relative', width: DONUT_WIDTH, height: DONUT_HEIGHT, flexShrink: 0 }}>
                <EditRuleModal rule={rule} isOpen={editRuleModalOpen} onClose={() => setEditRuleModalOpen(false)} />
                <Tooltip
                    arrow
                    open={tooltipOpen}
                    onClose={() => setTooltipOpen(false)}
                    onOpen={() => setTooltipOpen(true)}
                    slotProps={{
                        tooltip: { sx: { backgroundColor: 'background.paper', border: '1px solid #e0e0e0' } },
                    }}
                    title={
                        <List>
                            {[
                                {
                                    primaryText: 'View details',
                                    icon: null,
                                    onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                                        e.stopPropagation();
                                        setTooltipOpen(false);
                                        openRulePanel({
                                            nodeId: id,
                                            ruleId: data.ruleId,
                                            type: 'automation',
                                        });
                                    },
                                },
                                {
                                    primaryText: 'View Processes',
                                    icon: <Cog />,
                                    onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                                        e.stopPropagation();
                                        if (!projectId) return;
                                        ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                                            { id: 'App', value: (rule.app as IApp)?.name },
                                        ]);
                                        navigate(`/projects/${projectId}/processing/processes`);
                                    },
                                },
                                {
                                    primaryText: 'Edit',
                                    icon: <Pencil />,
                                    onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                                        e.stopPropagation();
                                        setEditRuleModalOpen(true);
                                    },
                                },
                            ].map((item) => (
                                <ListItem disablePadding key={item.primaryText}>
                                    <ListItemButton onClick={item.onClick} sx={{ padding: '4px 8px' }}>
                                        <ListItemIcon>{item.icon}</ListItemIcon>
                                        <ListItemText
                                            slotProps={{
                                                primary: { sx: { color: 'primary.main' }, variant: 'body2' },
                                            }}
                                            primary={item.primaryText}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    }
                >
                    <Box
                        width={DONUT_WIDTH}
                        height={DONUT_HEIGHT}
                        className="pipeline-app-node-container"
                        sx={{
                            color: anyRuleActive ? 'white' : 'grey.600',
                            backgroundColor: anyRuleActive ? 'primary.main' : 'grey.300',
                            opacity: anyRuleActive ? 1 : 0.55,
                            filter: anyRuleActive ? 'none' : 'grayscale(0.45)',
                            border: anyRuleActive ? 'none' : '3px dashed',
                            borderColor: 'grey.500',
                            boxSizing: 'border-box',
                        }}
                    >
                        {anyRuleActive ? (
                            <Box position="absolute">
                                <Typography fontSize="1.8rem" color="gray.300">
                                    <CheckIcon color="lightgreen" size={100} />
                                </Typography>
                            </Box>
                        ) : (
                            <Box position="absolute">
                                <Typography fontSize="1.8rem" color="gray.300">
                                    <XIcon color="#9e9e9e" size={100} />
                                </Typography>
                            </Box>
                        )}
                        <Box sx={{ opacity: anyRuleActive ? 1 : 0.7 }}>
                            {/* <DonutChart height="250px" fontSize="50px" width="250px" segments={statsAsList} /> */}
                        </Box>
                    </Box>
                </Tooltip>
            </Box>
        </Box>
    );
}

export default PipelineFlowchartAppNode;
