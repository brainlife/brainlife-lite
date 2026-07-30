import DonutChart, { IDonutChartSegment } from '@/components/DonutChart';
import { ENodeType, IPipelineAppNodeData } from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import EditRuleModal from '@/features/ProjectProcessingPipeline/components/EditRuleModal';
import usePipelineSidePanelState from '@/features/ProjectProcessingPipeline/hooks/usePipelineSidePanelState';
import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetRuleLogByRuleId from '@/hooks/useGetRuleLog';
import { IApp } from '@/models/App.model';
import {
    Box,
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
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckIcon, Cog, Pencil, XIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Handle, NodeProps, Position, useUpdateNodeInternals } from 'reactflow';

const WIDTH = getWidth(ENodeType.TASK_OR_RULE);
const HEIGHT = getHeight(ENodeType.TASK_OR_RULE);

function PipelineFlowchartAppNode(props: NodeProps<IPipelineAppNodeData>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { openRulePanel } = usePipelineSidePanelState();
    const { id, data } = props;
    const navigate = useNavigate();
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(data.appId));
    const updateNodeInternals = useUpdateNodeInternals();
    const { data: rule, isLoading: ruleIsLoading } = useQuery(ruleQueries.detail(data?.ruleId));
    const { data: ruleLog, isLoading: ruleLogIsLoading } = useGetRuleLogByRuleId(data.ruleId);
    const [tooltipOpen, setTooltipOpen] = useState(false);
    const [editRuleModalOpen, setEditRuleModalOpen] = useState(false);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals, app]);

    useEffect(() => {
        updateNodeInternals(id);
    }, [id, updateNodeInternals]);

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

    const numReadyForProcessing = rule?.stats?.tasks?.requested || 0;
    const numProcessing = (rule?.stats?.tasks?.running || 0) + (rule?.stats?.tasks?.running_sync || 0);
    const numComplete = rule?.stats?.tasks?.finished || 0;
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
            value: rule?.stats?.tasks?.failed || 0,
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

    if (isError) {
        return (
            <>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: WIDTH,
                        height: HEIGHT,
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
            </>
        );
    }

    if (isLoading || !rule || ruleLogIsLoading || ruleIsLoading) {
        return (
            <>
                <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
                <Skeleton variant="circular" width={WIDTH} height={HEIGHT} />
                <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
            </>
        );
    }

    return (
        <>
            <Box
                sx={{
                    width: '450px',
                    maxWidth: '450px',
                    whiteSpace: 'wrap',
                    marginBottom: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    position: 'absolute',
                    left: -125,
                    bottom: 220,
                    flexDirection: 'column',
                }}
            >
                <Typography fontSize="3rem">{app?.name || ''}</Typography>
            </Box>
            <Handle style={{ zIndex: 999 }} type="target" id={`${id}:input`} position={Position.Left} />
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
                                        slotProps={{ primary: { sx: { color: 'primary.main' }, variant: 'body2' } }}
                                        primary={item.primaryText}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                }
            >
                <Box
                    width={WIDTH}
                    height={HEIGHT}
                    className="pipeline-app-node-container"
                    sx={{
                        color: rule.active ? 'white' : 'primary.main',
                        backgroundColor: rule.active ? 'primary.main' : 'grey.400',
                    }}
                >
                    {rule.active ? (
                        <Box position="absolute">
                            <Typography fontSize="1.8rem" color="gray.300">
                                <CheckIcon color="lightgreen" size={100} />
                            </Typography>
                        </Box>
                    ) : (
                        <Box position="absolute">
                            <Typography fontSize="1.8rem" color="gray.300">
                                <XIcon color="gray" size={100} />
                            </Typography>
                        </Box>
                    )}
                    <DonutChart height="250px" fontSize="50px" width="250px" segments={statsAsList} />
                </Box>
            </Tooltip>

            <Handle style={{ zIndex: 999 }} type="source" id={`${id}:output`} position={Position.Right} />
        </>
    );
}

export default PipelineFlowchartAppNode;
