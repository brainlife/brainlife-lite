import ConfirmationDialog from '@/ui/ConfirmationDialog';
import { Box, Menu, MenuItem, Typography } from '@mui/material';
import { ArrowDown, ArrowLeftRight, ArrowUp, ListIcon, Pencil, Trash2 } from 'lucide-react';
import type usePipelineAutomationActions from '../hooks/usePipelineAutomationActions';
import type { PipelineGroupOption } from './PipelineAutomationsListItem';

function PipelineAutomationsListItemMenus({
    actions,
    pipelineGroupOptions,
    managed,
}: {
    actions: ReturnType<typeof usePipelineAutomationActions>;
    pipelineGroupOptions: PipelineGroupOption[];
    /** A standard pipeline's copy: the lab or center changes it, not the project */
    managed: boolean;
}) {
    return (
        <>
            {actions.menuAnchor && (
                <Menu
                    anchorEl={actions.menuAnchor}
                    open
                    onClose={actions.closeMenus}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem onClick={actions.handleViewRule}>
                        <ListIcon size={16} style={{ marginRight: 8 }} />
                        View Automation
                    </MenuItem>
                    {!managed && (
                        <MenuItem onClick={actions.handleEditRule}>
                            <Pencil size={16} style={{ marginRight: 8 }} />
                            Edit
                        </MenuItem>
                    )}
                    {!managed && (
                        <MenuItem
                            onClick={(event) => actions.openMoveMenu(event.currentTarget)}
                            disabled={actions.updatePipelinesIsPending}
                        >
                            <ArrowLeftRight size={16} style={{ marginRight: 8 }} />
                            Switch Group
                        </MenuItem>
                    )}
                    <MenuItem
                        onClick={() => actions.handleReorder('up')}
                        disabled={!actions.canMoveUp || actions.updatePipelinesIsPending}
                    >
                        <ArrowUp size={16} style={{ marginRight: 8 }} />
                        Move up
                    </MenuItem>
                    <MenuItem
                        onClick={() => actions.handleReorder('down')}
                        disabled={!actions.canMoveDown || actions.updatePipelinesIsPending}
                    >
                        <ArrowDown size={16} style={{ marginRight: 8 }} />
                        Move down
                    </MenuItem>
                    {!managed && (
                        <MenuItem onClick={actions.openDeleteDialog} sx={{ color: 'error.main' }}>
                            <Trash2 size={16} style={{ marginRight: 8 }} />
                            Delete
                        </MenuItem>
                    )}
                </Menu>
            )}

            {actions.moveMenuAnchor && (
                <Menu
                    anchorEl={actions.moveMenuAnchor}
                    open
                    onClose={actions.closeMoveMenu}
                    anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    {pipelineGroupOptions.map((group) => (
                        <MenuItem
                            key={`${group.itemIndex}:${group.id || group.name}`}
                            disabled={actions.updatePipelinesIsPending}
                            onClick={() => actions.handleMoveToGroup({ type: 'group', itemIndex: group.itemIndex })}
                        >
                            {group.name}
                        </MenuItem>
                    ))}
                    <MenuItem
                        disabled={actions.updatePipelinesIsPending}
                        onClick={() => actions.handleMoveToGroup({ type: 'ungrouped' })}
                    >
                        Not grouped
                    </MenuItem>
                </Menu>
            )}

            {actions.deleteDialogOpen && (
                <ConfirmationDialog
                    isOpen
                    onClose={(confirmed) => {
                        if (!confirmed) {
                            actions.closeDeleteDialog();
                            return;
                        }
                        actions.handleDeleteRule();
                    }}
                    isLoading={actions.deleteRuleIsPending}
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
        </>
    );
}

export default PipelineAutomationsListItemMenus;
