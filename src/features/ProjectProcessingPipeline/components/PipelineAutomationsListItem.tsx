import AvatarBrainlife from '@/components/AvatarBrainlife';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { RuleWithApp } from '@/hooks/ruleQueries';
import useDeleteRuleById from '@/hooks/useDeleteRuleById';
import useUpdateProjectPipelines from '@/hooks/useUpdateProjectPipelines';
import {
    canReorderPipelineItem,
    moveRuleInPipeline,
    reorderPipelineItem,
    type MoveRuleTarget,
    type PipelineReorderTarget,
} from '@/hooks/useUpdateProjectPipelines.helpers';
import { IApp } from '@/models/App.model';
import { IProjectPipeline } from '@/models/Pipeline.model';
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
import { ArrowDown, ArrowLeftRight, ArrowUp, EllipsisVertical, EyeOff, ListIcon, Pencil, Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useNodeSelection } from '../contexts/NodeSelectionContext';
import type { PipelineGraphNode } from '../pipeline.types';
import EditRuleModal from './EditRuleModal';
import { IGraphViewSettings } from '../hooks/usePipelineViewSettings';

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
    onSelect,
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
    onSelect: () => void;
}) {
    const appName = rule?.app?.name;
    const isNotGrouped = groupPipelineItemIndex == null;
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { selectedRule, close: closeSelection } = useNodeSelection();
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();

    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [moveMenuAnchor, setMoveMenuAnchor] = useState<HTMLElement | null>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const isHiddenOnCanvas = !graphViewSettings.showInactiveAutomations && !node.active;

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

    const handleViewProcesses = () => {
        if (!projectId) return;
        const ruleAppName = rule?.app && typeof rule.app === 'object' ? (rule.app as IApp).name : undefined;
        ProcessesTableLocalStorage.updateColumnFilters(
            projectId,
            ruleAppName ? [{ id: 'App', value: ruleAppName }] : []
        );
        navigate(`/projects/${projectId}/processing/processes`);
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
                    if (selectedRule?.ruleId === node.ruleId) closeSelection();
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
                onClick={onSelect}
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
                    slotProps={{ primary: { sx: { fontSize: '0.75rem' } }, secondary: { component: 'div' } }}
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
                                        '& .MuiChip-label': { px: 0.75, fontSize: '0.7rem' },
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
                                    '& .MuiChip-label': { px: 0.75, fontSize: '0.7rem' },
                                }}
                            />
                        </>
                    }
                />

                {isHiddenOnCanvas && (
                    <Tooltip title="Currently Hidden">
                        <Box
                            component="span"
                            sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                mt: 0.5,
                                color: 'text.disabled',
                                flexShrink: 0,
                            }}
                        >
                            <EyeOff size={16} />
                        </Box>
                    </Tooltip>
                )}

                <Tooltip title="Automation settings">
                    <IconButton
                        size="small"
                        aria-label="Automation settings"
                        onClick={(event) => {
                            event.stopPropagation();
                            setMenuAnchor(event.currentTarget);
                        }}
                        sx={{ mt: 0.25, flexShrink: 0 }}
                    >
                        <EllipsisVertical size={18} />
                    </IconButton>
                </Tooltip>
            </ListItemButton>

            {menuAnchor && (
                <Menu
                    anchorEl={menuAnchor}
                    open
                    onClose={closeMenus}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem onClick={handleViewProcesses}>
                        <ListIcon size={16} style={{ marginRight: 8 }} />
                        View Processes
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setEditModalOpen(true);
                            closeMenus();
                        }}
                    >
                        <Pencil size={16} style={{ marginRight: 8 }} />
                        Edit
                    </MenuItem>
                    <MenuItem
                        onClick={(event) => setMoveMenuAnchor(event.currentTarget)}
                        disabled={updatePipelinesIsPending}
                    >
                        <ArrowLeftRight size={16} style={{ marginRight: 8 }} />
                        Move to Rule group
                    </MenuItem>
                    <MenuItem onClick={() => handleReorder('up')} disabled={!canMoveUp || updatePipelinesIsPending}>
                        <ArrowUp size={16} style={{ marginRight: 8 }} />
                        Move up
                    </MenuItem>
                    <MenuItem onClick={() => handleReorder('down')} disabled={!canMoveDown || updatePipelinesIsPending}>
                        <ArrowDown size={16} style={{ marginRight: 8 }} />
                        Move down
                    </MenuItem>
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

            {editModalOpen && <EditRuleModal isOpen onClose={() => setEditModalOpen(false)} rule={rule} />}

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
