import { appQueries } from '@/domains/app/appQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import useUpdateProjectPipelines from '@/domains/rule/useUpdateProjectPipelines';
import { getPipelineGroupOptions, reorderPipelineItem } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { Box, Divider, IconButton, InputAdornment, List, TextField, Tooltip, Typography } from '@mui/material';
import { useQueries, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { Fragment, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useReactFlow } from 'reactflow';
import { focusSelectedNode } from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph.canvas';
import { getCanvasNodeRuleId } from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.defs';
import { filterPipelineListEntries } from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.graph';
import { IGraphViewSettings } from '@/features/ProjectProcessingPipeline/Graph/usePipelineViewSettings';
import type { PipelineGraph, PipelineGraphGroup, PipelineGraphNode } from '@/domains/pipeline/PipelineGraph.model';
import EditAutomationGroupDialog from './EditAutomationGroupDialog';
import PipelineAutomationsListGroup from './PipelineAutomationsListGroup';
import PipelineAutomationsListItem from './PipelineAutomationsListItem';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';

const EXPANDED_WIDTH = 300;
const COLLAPSED_WIDTH = 40;
const LIST_COLLAPSE_STORAGE_KEY = 'pipeline-automations-list-collapsed';

function PipelineAutomationsList({
    graph,
    graphViewSettings,
    toggleGroupExpanded,
}: {
    graph: PipelineGraph;
    graphViewSettings: IGraphViewSettings;
    toggleGroupExpanded: (groupId: string, options?: { expand?: boolean }) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { getNode, setCenter } = useReactFlow();
    const { pipelineModal, openPipelineModal } = useProjectProcessingNavigation();
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();

    const [search, setSearch] = useState('');
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem(LIST_COLLAPSE_STORAGE_KEY) === 'true';
        } catch {
            return false;
        }
    });
    const [editingGroup, setEditingGroup] = useState<PipelineGraphGroup | null>(null);
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: rules } = useQuery(ruleQueries.projects.id(projectId));
    const ruleById = useMemo(() => {
        const map = new Map<string, NonNullable<typeof rules>[number]>();
        (rules || []).forEach((rule) => {
            if (rule._id) map.set(rule._id, rule);
        });
        return map;
    }, [rules]);

    const pipelineGroupOptions = useMemo(() => getPipelineGroupOptions(project?.pipelines), [project?.pipelines]);

    const appIds = useMemo(() => [...new Set(graph.nodes.map((node) => node.appId))], [graph.nodes]);
    const appQueriesResults = useQueries({
        queries: appIds.map((appId) => ({
            ...appQueries.detail(appId),
            enabled: !!appId,
        })),
    });

    const appNameById = useMemo(() => {
        const map = new Map<string, string>();
        appQueriesResults.forEach((result, index) => {
            const appId = appIds[index];
            if (result.data?.name) map.set(appId, result.data.name);
        });
        return map;
    }, [appIds, appQueriesResults]);

    const filteredListEntries = useMemo(
        () => filterPipelineListEntries(graph, appNameById, search),
        [appNameById, graph, search]
    );

    const handleToggleCollapsed = () => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(LIST_COLLAPSE_STORAGE_KEY, String(next));
            } catch {
                // ignore
            }
            return next;
        });
    };

    const handleFocusNode = (selectedNode: PipelineGraphNode) => {
        if (selectedNode.groupId) {
            toggleGroupExpanded(selectedNode.groupId, { expand: true });
        }
        // If the node is already on the canvas (group already expanded), center immediately
        // Use setTimeout to interrupt PipelineFlowchart's fitView useEffect call, called on topology change
        setTimeout(() => {
            focusSelectedNode(getCanvasNodeRuleId(selectedNode), getNode, setCenter);
        }, 200);
    };

    const handleOpenNode = (selectedNode: PipelineGraphNode) => {
        if (selectedNode.groupId) {
            toggleGroupExpanded(selectedNode.groupId, { expand: true });
        }
        openPipelineModal(selectedNode.ruleId, 'summary');
    };

    const handleReorderGroup = (itemIndex: number, direction: 'up' | 'down') => {
        if (!projectId || !project?.pipelines) return;
        const nextPipeline = reorderPipelineItem(project.pipelines, { type: 'group', itemIndex }, direction);
        if (!nextPipeline) return;
        updatePipelines(
            { projectId, pipeline: nextPipeline },
            {
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error reordering the group' });
                },
            }
        );
    };

    if (collapsed) {
        return (
            <Box
                sx={{
                    width: COLLAPSED_WIDTH,
                    flexShrink: 0,
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    backgroundColor: 'background.paper',
                    pt: 1,
                }}
            >
                <Tooltip title="Show automations list">
                    <IconButton size="small" onClick={handleToggleCollapsed}>
                        <ChevronLeft size={18} />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: EXPANDED_WIDTH,
                flexShrink: 0,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.paper',
                borderLeft: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 1,
                    minHeight: '42.5px', // add 1px for border so its inline with the left flowchart
                    boxSizing: 'border-box',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Typography variant="body2" sx={{ px: 1 }}>
                    Automations
                </Typography>
                <Tooltip title="Hide automations list">
                    <IconButton size="small" onClick={handleToggleCollapsed}>
                        <ChevronRight size={18} />
                    </IconButton>
                </Tooltip>
            </Box>

            <Box sx={{ p: 1 }}>
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Search automations"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            </Box>
            <List dense sx={{ overflow: 'auto', flex: 1, minHeight: 0, py: 0 }}>
                {filteredListEntries.map((entry, entryIndex) => {
                    const entryKey = entry.type === 'rule' ? `rule:${entry.ruleId}` : entry.group.id;
                    const divider = entryIndex > 0 ? <Divider component="li" /> : null;

                    if (entry.type === 'rule') {
                        return (
                            <Fragment key={entryKey}>
                                {divider}
                                <Box>
                                    <PipelineAutomationsListItem
                                        node={entry.node}
                                        selected={pipelineModal?.ruleId === entry.ruleId}
                                        rule={ruleById.get(entry.ruleId)}
                                        pipeline={project?.pipelines}
                                        pipelineGroupOptions={pipelineGroupOptions}
                                        graphViewSettings={graphViewSettings}
                                        onFocus={() => handleFocusNode(entry.node)}
                                        onOpen={() => handleOpenNode(entry.node)}
                                    />
                                </Box>
                            </Fragment>
                        );
                    }

                    return (
                        <Fragment key={entryKey}>
                            {divider}
                            <PipelineAutomationsListGroup
                                group={entry.group}
                                nodes={entry.nodes}
                                ruleById={ruleById}
                                pipelineModal={pipelineModal}
                                pipeline={project?.pipelines}
                                pipelineGroupOptions={pipelineGroupOptions}
                                graphViewSettings={graphViewSettings}
                                updatePipelinesIsPending={updatePipelinesIsPending}
                                onFocusNode={handleFocusNode}
                                onOpenNode={handleOpenNode}
                                onEditGroup={setEditingGroup}
                                onReorderGroup={handleReorderGroup}
                            />
                        </Fragment>
                    );
                })}
                {filteredListEntries.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
                        No automations found
                    </Typography>
                )}
            </List>

            {editingGroup?.pipelineItemIndex != null && (
                <EditAutomationGroupDialog
                    key={editingGroup.id}
                    isOpen
                    onClose={() => setEditingGroup(null)}
                    itemIndex={editingGroup.pipelineItemIndex}
                    initialName={editingGroup.name}
                    initialColor={editingGroup.color}
                />
            )}
        </Box>
    );
}

export default PipelineAutomationsList;
