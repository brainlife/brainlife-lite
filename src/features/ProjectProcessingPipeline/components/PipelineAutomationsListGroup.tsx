import { RuleWithApp } from '@/domains/rule/ruleQueries';
import { canReorderPipelineItem } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { IProjectPipeline } from '@/domains/rule/Pipeline.model';
import { Box, IconButton, ListSubheader, Tooltip, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, EyeOff, Lock, Pencil } from 'lucide-react';
import StandardPipelineGroupActions from './StandardPipelineGroupActions';
import type { PipelineModalSelection } from '@/app/ProjectProcessingNavigationContext.helpers';
import { IGraphViewSettings } from '@/features/ProjectProcessingPipeline/Graph/usePipelineViewSettings';
import type { PipelineGraphGroup, PipelineGraphNode } from '@/domains/pipeline/PipelineGraph.model';
import type { PipelineGroupOption } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import PipelineAutomationsListItem from './PipelineAutomationsListItem';

function PipelineAutomationsListGroup({
    group,
    nodes,
    ruleById,
    pipeline,
    pipelineGroupOptions,
    graphViewSettings,
    updatePipelinesIsPending,
    pipelineModal,
    onFocusNode,
    onOpenNode,
    onEditGroup,
    onReorderGroup,
}: {
    group: PipelineGraphGroup;
    nodes: PipelineGraphNode[];
    ruleById: Map<string, RuleWithApp>;
    pipelineModal: PipelineModalSelection | null;
    pipeline: IProjectPipeline | undefined;
    pipelineGroupOptions: PipelineGroupOption[];
    graphViewSettings: IGraphViewSettings;
    updatePipelinesIsPending: boolean;
    onFocusNode: (node: PipelineGraphNode) => void;
    onOpenNode: (node: PipelineGraphNode) => void;
    onEditGroup: (group: PipelineGraphGroup) => void;
    onReorderGroup: (itemIndex: number, direction: 'up' | 'down') => void;
}) {
    const canEditGroup = group.pipelineItemIndex != null;
    const groupReorderTarget =
        group.pipelineItemIndex != null ? { type: 'group' as const, itemIndex: group.pipelineItemIndex } : null;
    const canMoveGroupUp = !!groupReorderTarget && canReorderPipelineItem(pipeline, groupReorderTarget, 'up');
    const canMoveGroupDown = !!groupReorderTarget && canReorderPipelineItem(pipeline, groupReorderTarget, 'down');
    const isHiddenOnCanvas = !graphViewSettings.showInactiveAutomations && !nodes.some((node) => node.active);

    return (
        <Box>
            <ListSubheader
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    lineHeight: '36px',
                    bgcolor: 'background.paper',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    {group.color && (
                        <Box
                            sx={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                bgcolor: group.color,
                                flexShrink: 0,
                            }}
                        />
                    )}
                    <Tooltip title={group.name}>
                        <Typography
                            component="span"
                            variant="body2"
                            noWrap
                            sx={{ fontWeight: 600, color: 'text.secondary' }}
                        >
                            {group.name} ({group.ruleIds.length})
                        </Typography>
                    </Tooltip>
                    {group.locked ? (
                        <Tooltip title="Set up by the lab or center; runs under its robot account. A project admin can pause it here.">
                            <Lock size={14} aria-label="Standard pipeline" />
                        </Tooltip>
                    ) : null}
                    {isHiddenOnCanvas && (
                        <Tooltip title="Hidden from canvas">
                            <Box
                                component="span"
                                sx={{ display: 'inline-flex', color: 'text.disabled', flexShrink: 0 }}
                            >
                                <EyeOff size={14} />
                            </Box>
                        </Tooltip>
                    )}
                </Box>
                {canEditGroup && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mr: -0.5 }}>
                        <Tooltip title="Move group up">
                            <span>
                                <IconButton
                                    size="small"
                                    aria-label={`Move group ${group.name} up`}
                                    disabled={!canMoveGroupUp || updatePipelinesIsPending}
                                    onClick={() => onReorderGroup(group.pipelineItemIndex as number, 'up')}
                                >
                                    <ArrowUp size={14} />
                                </IconButton>
                            </span>
                        </Tooltip>
                        <Tooltip title="Move group down">
                            <span>
                                <IconButton
                                    size="small"
                                    aria-label={`Move group ${group.name} down`}
                                    disabled={!canMoveGroupDown || updatePipelinesIsPending}
                                    onClick={() => onReorderGroup(group.pipelineItemIndex as number, 'down')}
                                >
                                    <ArrowDown size={14} />
                                </IconButton>
                            </span>
                        </Tooltip>
                        {group.locked ? (
                            <StandardPipelineGroupActions
                                rules={group.ruleIds.map((id) => ruleById.get(id)).filter((r): r is RuleWithApp => !!r)}
                            />
                        ) : (
                            <Tooltip title="Edit group">
                                <IconButton
                                    size="small"
                                    aria-label={`Edit group ${group.name}`}
                                    onClick={() => onEditGroup(group)}
                                >
                                    <Pencil size={14} />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>
                )}
            </ListSubheader>
            <Box
                sx={{
                    ml: 2,
                    mb: 1,
                    borderLeft: 4,
                    borderColor: group.color || 'divider',
                }}
            >
                {nodes.length === 0 && group.ruleIds.length === 0 ? (
                    <Typography variant="data" color="text.secondary" sx={{ pl: 1, pb: 1 }}>
                        No automations in this group
                    </Typography>
                ) : (
                    nodes.map((node) => (
                        <PipelineAutomationsListItem
                            key={node.ruleId}
                            node={node}
                            selected={pipelineModal?.ruleId === node.ruleId}
                            rule={ruleById.get(node.ruleId)}
                            pipeline={pipeline}
                            pipelineGroupOptions={pipelineGroupOptions}
                            groupPipelineItemIndex={group.pipelineItemIndex}
                            graphViewSettings={graphViewSettings}
                            onFocus={() => onFocusNode(node)}
                            onOpen={() => onOpenNode(node)}
                        />
                    ))
                )}
            </Box>
        </Box>
    );
}

export default PipelineAutomationsListGroup;
