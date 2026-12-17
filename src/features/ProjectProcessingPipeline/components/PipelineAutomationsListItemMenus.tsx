import ConfirmationDialog from '@/ui/ConfirmationDialog';
import { Box, Menu, MenuItem, Typography } from '@mui/material';
import { ArrowDown, ArrowLeftRight, ArrowUp, ListIcon, Pencil, Trash2 } from 'lucide-react';
import type { PipelineAutomationActions } from '../hooks/usePipelineAutomationActions';
import type { PipelineGroupOption } from '@/domains/rule/useUpdateProjectPipelines.helpers';

function PipelineAutomationsListItemMenus({
    automationActions,
    pipelineGroupOptions,
    managed,
}: {
    automationActions: PipelineAutomationActions;
    pipelineGroupOptions: PipelineGroupOption[];
    /** A standard pipeline's copy: the lab or center changes it, not the project */
    managed: boolean;
}) {
    return (
        <>
            {automationActions.menuAnchor && (
                <Menu
                    anchorEl={automationActions.menuAnchor}
                    open
                    onClose={automationActions.handleMenusClose}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem onClick={automationActions.handleViewRule}>
                        <ListIcon size={16} style={{ marginRight: 8 }} />
                        View Automation
                    </MenuItem>
                    {!managed && (
                        <MenuItem onClick={automationActions.handleEditRule}>
                            <Pencil size={16} style={{ marginRight: 8 }} />
                            Edit
                        </MenuItem>
                    )}
                    {!managed && (
                        <MenuItem
                            onClick={(event) => automationActions.handleMoveMenuOpen(event.currentTarget)}
                            disabled={automationActions.updatePipelinesIsPending}
                        >
                            <ArrowLeftRight size={16} style={{ marginRight: 8 }} />
                            Switch Group
                        </MenuItem>
                    )}
                    <MenuItem
                        onClick={() => automationActions.handleReorder('up')}
                        disabled={!automationActions.canMoveUp || automationActions.updatePipelinesIsPending}
                    >
                        <ArrowUp size={16} style={{ marginRight: 8 }} />
                        Move up
                    </MenuItem>
                    <MenuItem
                        onClick={() => automationActions.handleReorder('down')}
                        disabled={!automationActions.canMoveDown || automationActions.updatePipelinesIsPending}
                    >
                        <ArrowDown size={16} style={{ marginRight: 8 }} />
                        Move down
                    </MenuItem>
                    {!managed && (
                        <MenuItem onClick={automationActions.handleDeleteDialogOpen} sx={{ color: 'error.main' }}>
                            <Trash2 size={16} style={{ marginRight: 8 }} />
                            Delete
                        </MenuItem>
                    )}
                </Menu>
            )}

            {automationActions.moveMenuAnchor && (
                <Menu
                    anchorEl={automationActions.moveMenuAnchor}
                    open
                    onClose={automationActions.handleMoveMenuClose}
                    anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    {pipelineGroupOptions.map((group) => (
                        <MenuItem
                            key={`${group.itemIndex}:${group.id || group.name}`}
                            disabled={automationActions.updatePipelinesIsPending}
                            onClick={() =>
                                automationActions.handleMoveToGroup({ type: 'group', itemIndex: group.itemIndex })
                            }
                        >
                            {group.name}
                        </MenuItem>
                    ))}
                    <MenuItem
                        disabled={automationActions.updatePipelinesIsPending}
                        onClick={() => automationActions.handleMoveToGroup({ type: 'ungrouped' })}
                    >
                        Not grouped
                    </MenuItem>
                </Menu>
            )}

            {automationActions.deleteDialogOpen && (
                <ConfirmationDialog
                    isOpen
                    onClose={(confirmed) => {
                        if (!confirmed) {
                            automationActions.handleDeleteDialogClose();
                            return;
                        }
                        automationActions.handleDeleteRule();
                    }}
                    isLoading={automationActions.deleteRuleIsPending}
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
