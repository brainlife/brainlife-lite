import useDeleteRuleById from '@/hooks/useDeleteRuleById';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { IRule } from '@/models/Pipeline.model';
import { Box, Button, CircularProgress, FormControlLabel, Switch, Typography } from '@mui/material';
import { Edit2, TrashIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import ConfirmationDialog from '../../../components/ConfirmationDialog';
import usePipelineModalNavigation from '../hooks/usePipelineModalNavigation';
import EditRuleModal from './EditRuleModal';

function FlowchartSideMenuRuleActionsMui({ rule }: { rule: IRule | undefined }) {
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updateRule, isPending: updateRuleIsPending } = useUpdateRuleById();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);
    const [editModalIsOpen, setEditModalIsOpen] = useState(false);
    const { enqueueSnackbar } = useSnackbar();
    const { close } = usePipelineModalNavigation();

    const handleDeleteRule = () => {
        if (!rule?._id) return;

        deleteRule(
            {
                ruleId: rule?._id,
                projectId: rule?.project as string,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Automation deleted',
                    });
                    setConfirmationModalIsOpen(false);
                    close();
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error',
                    });
                },
            }
        );
    };

    const updateIsActive = (isActive: boolean) => {
        if (!rule?._id) return;

        updateRule(
            {
                rule: {
                    _id: rule._id,
                    active: isActive,
                },
                projectId: rule.project as string,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Automation updated',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error',
                    });
                },
            }
        );
    };

    const handleCloseConfirmationModal = (ok: boolean) => {
        if (!ok) {
            setConfirmationModalIsOpen(false);
        } else {
            handleDeleteRule();
        }
    };

    return (
        <Box
            width="100%"
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{ marginBottom: '0.5rem' }}
        >
            <Box width="130px" display="flex" justifyContent="center">
                {updateRuleIsPending ? (
                    <CircularProgress size={20} />
                ) : (
                    <Box display="flex" alignItems="center">
                        <FormControlLabel
                            control={
                                <Switch
                                    size="small"
                                    color="info"
                                    checked={rule?.active || false}
                                    onChange={(e) => updateIsActive(e.target.checked)}
                                />
                            }
                            slotProps={{ typography: { variant: 'body2', marginLeft: '4px' } }}
                            label={rule?.active ? 'ACTIVE' : 'INACTIVE'}
                        />
                    </Box>
                )}
            </Box>
            <Box display="flex" alignItems="center">
                <EditRuleModal isOpen={editModalIsOpen} onClose={() => setEditModalIsOpen(false)} rule={rule} />
                <Button
                    variant="contained"
                    color="warning"
                    disableElevation
                    size="small"
                    sx={{ mx: 1, color: 'primary.contrastText', fontSize: '12px' }}
                    aria-label="edit"
                    startIcon={<Edit2 size={16} />}
                    onClick={() => setEditModalIsOpen(true)}
                >
                    Edit
                </Button>
                <ConfirmationDialog
                    isOpen={confirmationModalIsOpen}
                    onClose={handleCloseConfirmationModal}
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
                <Button
                    variant="contained"
                    color="error"
                    disableElevation
                    size="small"
                    sx={{ color: 'primary.contrastText', fontSize: '12px' }}
                    aria-label="delete"
                    onClick={() => setConfirmationModalIsOpen(true)}
                    startIcon={<TrashIcon size={18} />}
                >
                    Delete
                </Button>
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuRuleActionsMui;
