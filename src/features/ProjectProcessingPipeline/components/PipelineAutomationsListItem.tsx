import AvatarBrainlife from '@/ui/AvatarBrainlife';
import ConfirmationDialog from '@/ui/ConfirmationDialog';
import { RuleWithApp } from '@/domains/rule/ruleQueries';
import useDeleteRuleById from '@/domains/rule/useDeleteRuleById';
import useUpdateProjectPipelines from '@/domains/rule/useUpdateProjectPipelines';
import {
    canReorderPipelineItem,
    moveRuleInPipeline,
    reorderPipelineItem,
    type MoveRuleTarget,
    type PipelineReorderTarget,
} from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { IProjectPipeline } from '@/domains/rule/Pipeline.model';
import {
    Box,
    Chip,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Tooltip,
    Typography,
} from '@mui/material';
import {
    ArrowDown,
    ArrowLeftRight,
    ArrowUp,
    EllipsisVertical,
    EyeOff,
    ListIcon,
    Pencil,
    Search,
    Trash2,
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import type { PipelineGraphNode } from '@/domains/pipeline/PipelineGraph.model';
import { IGraphViewSettings } from '@/domains/pipeline/usePipelineViewSettings';

export type PipelineGroupOption = {
    /** Index of the group in `project.pipelines.items` */
    itemIndex: number;
    id: string | undefined;
    name: string;
};

function PipelineAutomationsListItem({
    node,
    selected,
    rule,
    pipeline,
    pipelineGroupOptions,
    groupPipelineItemIndex,
    graphViewSettings,
    onFocus,
    onOpen,
}: {
    node: PipelineGraphNode;
    selected: boolean;
    rule: RuleWithApp | undefined;
    pipeline: IProjectPipeline | undefined;
    pipelineGroupOptions: PipelineGroupOption[];
    /** Set when this rule belongs to a real pipeline group; omit for free (not grouped) rules */
    groupPipelineItemIndex?: number;
    /** When false, inactive automations are hidden on the canvas */
    graphViewSettings: IGraphViewSettings;
    /** Centers the canvas on this rule without opening the summary modal */
    onFocus: () => void;
    /** Opens the modal for this rule (`?pipeline_ruleId=` + `pipeline_view`) */
    onOpen: () => void;
}) {
    const appName = rule?.app?.name;
    const isNotGrouped = groupPipelineItemIndex == null;
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { pipelineModal, closePipelineModal, openPipelineModal } = useProjectProcessingNavigation();
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();

    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [moveMenuAnchor, setMoveMenuAnchor] = useState<HTMLElement | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const isHiddenOnCanvas = !graphViewSettings.showInactiveAutomations && !node.active;
    const managed = !!rule?.managed;

    const reorderTarget: PipelineReorderTarget =
        groupPipelineItemIndex != null
            ? { type: 'ruleInGroup', groupItemIndex: groupPipelineItemIndex, ruleId: node.ruleId }
            : { type: 'ungroupedRule', ruleId: node.ruleId };
    const canMoveUp = canReorderPipelineItem(pipeline, reorderTarget, 'up');
    const canMoveDown = canReorderPipelineItem(pipeline, reorderTarget, 'down');

    const closeMenus = () => {
        setMenuAnchor(null);
        setMoveMenuAnchor(null);
    };

    const handleReorder = (direction: 'up' | 'down') => {
        if (!projectId || !pipeline) return;
        const nextPipeline = reorderPipelineItem(pipeline, reorderTarget, direction);
        if (!nextPipeline) return;
        updatePipelines(
            { projectId, pipeline: nextPipeline },
            {
                onSuccess: () => {
                    closeMenus();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error reordering the automation' });
                },
            }
        );
    };

    const handleViewRule = () => {
        onOpen();
        closeMenus();
    };

    const handleEditRule = () => {
        openPipelineModal(node.ruleId, 'edit');
        closeMenus();
    };

    const handleMoveToGroup = (target: MoveRuleTarget) => {
        if (!projectId || !pipeline) return;
        updatePipelines(
            { projectId, pipeline: moveRuleInPipeline(pipeline, node.ruleId, target) },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation moved' });
                    closeMenus();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error moving the automation' });
                },
            }
        );
    };

    const handleDeleteRule = () => {
        if (!projectId) return;
        deleteRule(
            { ruleId: node.ruleId, projectId },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation deleted' });
                    setDeleteDialogOpen(false);
                    if (pipelineModal?.ruleId === node.ruleId) closePipelineModal();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error' });
                },
            }
        );
    };

    return (
        <ListItem disablePadding>
            <ListItemButton
                selected={selected}
                onClick={onOpen}
                sx={{
                    py: 1.5,
                    px: 2,
                    alignItems: 'flex-start',
                    gap: 1,
                }}
            >
                <ListItemIcon>
                    <AvatarBrainlife {...rule?.app} avatarProps={{ variant: 'rounded' }} />
                </ListItemIcon>
                <ListItemText
                    sx={{ my: 0, mr: 0.5 }}
                    slotProps={{ primary: { variant: 'data' }, secondary: { component: 'div' } }}
                    primary={appName}
                    secondary={
                        <>
                            <Typography variant="body2" color="text.secondary" component="div">
                                {rule?.name ?? ''}
                            </Typography>
                            {isNotGrouped && (
                                <Chip
                                    label="Not grouped"
                                    size="small"
                                    variant="filled"
                                    sx={{
                                        mt: 0.5,
                                        mr: 1,
                                        height: 20,
                                        '& .MuiChip-label': { px: 0.75, typography: 'caption' },
                                    }}
                                />
                            )}
                            <Chip
                                label={rule?.active ? 'Active' : 'Inactive'}
                                size="small"
                                variant={rule?.active ? 'filled' : 'outlined'}
                                color={rule?.active ? 'success' : 'default'}
                                sx={{
                                    mt: 0.5,
                                    height: 20,
                                    '& .MuiChip-label': { px: 0.75, typography: 'caption' },
                                }}
                            />
                        </>
                    }
                />

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {isHiddenOnCanvas && (
                        <Tooltip title="Currently Hidden">
                            {/* Just using IconButton component for styling consistency. This is not actually a button and clicking it serves no purpose. */}
                            <IconButton size="small" sx={{ flexShrink: 0 }} disabled>
                                <EyeOff size={16} />
                            </IconButton>
                        </Tooltip>
                    )}

                    <Tooltip title="Focus on canvas">
                        <IconButton
                            size="small"
                            aria-label="Focus on canvas"
                            onClick={(event) => {
                                event.stopPropagation();
                                onFocus();
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <Search size={14} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Automation settings">
                        <IconButton
                            size="small"
                            aria-label="Automation settings"
                            onClick={(event) => {
                                event.stopPropagation();
                                setMenuAnchor(event.currentTarget);
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <EllipsisVertical size={14} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </ListItemButton>

            {menuAnchor && (
                <Menu
                    anchorEl={menuAnchor}
                    open
                    onClose={closeMenus}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem onClick={handleViewRule}>
                        <ListIcon size={16} style={{ marginRight: 8 }} />
                        View Automation
                    </MenuItem>
                    {/* a standard pipeline's copy: the lab or center changes it, not the project */}
                    {!managed && (
                        <MenuItem onClick={handleEditRule}>
                            <Pencil size={16} style={{ marginRight: 8 }} />
                            Edit
                        </MenuItem>
                    )}
                    {!managed && (
                        <MenuItem
                            onClick={(event) => setMoveMenuAnchor(event.currentTarget)}
                            disabled={updatePipelinesIsPending}
                        >
                            <ArrowLeftRight size={16} style={{ marginRight: 8 }} />
                            Switch Group
                        </MenuItem>
                    )}
                    <MenuItem onClick={() => handleReorder('up')} disabled={!canMoveUp || updatePipelinesIsPending}>
                        <ArrowUp size={16} style={{ marginRight: 8 }} />
                        Move up
                    </MenuItem>
                    <MenuItem onClick={() => handleReorder('down')} disabled={!canMoveDown || updatePipelinesIsPending}>
                        <ArrowDown size={16} style={{ marginRight: 8 }} />
                        Move down
                    </MenuItem>
                    {!managed && (
                        <MenuItem
                            onClick={() => {
                                setDeleteDialogOpen(true);
                                closeMenus();
                            }}
                            sx={{ color: 'error.main' }}
                        >
                            <Trash2 size={16} style={{ marginRight: 8 }} />
                            Delete
                        </MenuItem>
                    )}
                </Menu>
            )}

            {moveMenuAnchor && (
                <Menu
                    anchorEl={moveMenuAnchor}
                    open
                    onClose={() => setMoveMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    {pipelineGroupOptions.map((group) => (
                        <MenuItem
                            key={`${group.itemIndex}:${group.id || group.name}`}
                            disabled={updatePipelinesIsPending}
                            onClick={() => handleMoveToGroup({ type: 'group', itemIndex: group.itemIndex })}
                        >
                            {group.name}
                        </MenuItem>
                    ))}
                    <MenuItem
                        disabled={updatePipelinesIsPending}
                        onClick={() => handleMoveToGroup({ type: 'ungrouped' })}
                    >
                        Not grouped
                    </MenuItem>
                </Menu>
            )}

            {deleteDialogOpen && (
                <ConfirmationDialog
                    isOpen
                    onClose={(confirmed) => {
                        if (!confirmed) {
                            setDeleteDialogOpen(false);
                            return;
                        }
                        handleDeleteRule();
                    }}
                    isLoading={deleteRuleIsPending}
                    title="Delete Automation"
                    modalContent={
                        <Box>
                            <Typography>Are you sure you want to delete this automation?</Typography>
                            <Typography>
                                Deleting this automation will also remove all jobs being processed by this automation.
                            </Typography>
                            <Typography fontWeight="bold">This action cannot be reversed.</Typography>
                        </Box>
                    }
                />
            )}
        </ListItem>
    );
}

export default PipelineAutomationsListItem;
