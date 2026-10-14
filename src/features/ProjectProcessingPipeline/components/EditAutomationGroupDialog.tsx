import ConfirmationDialog from '@/components/ConfirmationDialog';
import { projectQueries } from '@/hooks/projectQueries';
import useUpdateProjectPipelines from '@/hooks/useUpdateProjectPipelines';
import { deleteAutomationGroup, updateAutomationGroup } from '@/hooks/useUpdateProjectPipelines.helpers';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { useParams } from 'react-router-dom';
import { resolveGroupColor } from './PipelineGroupNode';

function EditAutomationGroupDialog({
    isOpen,
    onClose,
    itemIndex,
    initialName,
    initialColor,
}: {
    isOpen: boolean;
    onClose: () => void;
    itemIndex: number;
    initialName: string;
    initialColor?: string;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();

    const [name, setName] = useState(initialName);
    const [color, setColor] = useState(resolveGroupColor(initialColor));
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setName(initialName);
        setColor(resolveGroupColor(initialColor));
        setDeleteConfirmOpen(false);
    }, [isOpen, initialName, initialColor]);

    const handleSave = () => {
        if (!projectId || !project?.pipelines) return;
        const trimmedName = name.trim();
        if (!trimmedName) return;

        updatePipelines(
            {
                projectId,
                pipeline: updateAutomationGroup(project.pipelines, itemIndex, { name: trimmedName, color }),
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation group updated' });
                    onClose();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating the automation group' });
                },
            }
        );
    };

    const handleDelete = () => {
        if (!projectId || !project?.pipelines) return;
        updatePipelines(
            {
                projectId,
                pipeline: deleteAutomationGroup(project.pipelines, itemIndex),
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation group deleted' });
                    setDeleteConfirmOpen(false);
                    onClose();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error deleting the automation group' });
                },
            }
        );
    };

    return (
        <>
            <Dialog
                open={isOpen}
                onClose={updatePipelinesIsPending ? undefined : onClose}
                fullWidth
                maxWidth="xs"
                slotProps={{
                    paper: {
                        elevation: 0,
                        sx: { borderRadius: 0.5 },
                    },
                }}
            >
                <DialogTitle sx={{ px: 2.5, pt: 2.5, pb: 1 }}>Edit automation group</DialogTitle>
                <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                    <TextField
                        autoFocus
                        fullWidth
                        label="Group name"
                        margin="dense"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        disabled={updatePipelinesIsPending}
                        sx={{ mb: 2 }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Group color
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                        <HexColorPicker color={color} onChange={setColor} style={{ width: '100%' }} />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                            <Box
                                sx={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 0.5,
                                    bgcolor: color,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    flexShrink: 0,
                                }}
                            />
                            <TextField
                                size="small"
                                fullWidth
                                value={color}
                                onChange={(event) => setColor(event.target.value)}
                                disabled={updatePipelinesIsPending}
                                slotProps={{ htmlInput: { maxLength: 7 } }}
                            />
                        </Box>
                    </Box>
                </DialogContent>

                <Divider />

                <DialogActions
                    sx={{
                        px: 2.5,
                        py: 1.5,
                        gap: 1,
                        bgcolor: 'surfaceMuted',
                        justifyContent: 'space-between',
                    }}
                >
                    <Button
                        size="small"
                        color="error"
                        disabled={updatePipelinesIsPending}
                        onClick={() => setDeleteConfirmOpen(true)}
                    >
                        Delete group
                    </Button>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            size="small"
                            onClick={onClose}
                            disabled={updatePipelinesIsPending}
                            color="inherit"
                            sx={{ color: 'text.secondary' }}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            disableElevation
                            disabled={!name.trim()}
                            loading={updatePipelinesIsPending}
                            onClick={handleSave}
                        >
                            Save
                        </Button>
                    </Box>
                </DialogActions>
            </Dialog>

            <ConfirmationDialog
                isOpen={deleteConfirmOpen}
                isLoading={updatePipelinesIsPending}
                title="Delete automation group"
                okButtonText="Delete"
                onClose={(confirmed) => {
                    if (!confirmed) {
                        setDeleteConfirmOpen(false);
                        return;
                    }
                    handleDelete();
                }}
                modalContent={
                    <Typography variant="body2" color="text.secondary">
                        This removes the group from the pipeline. Automations inside it will become ungrouped — they
                        will not be deleted.
                    </Typography>
                }
            />
        </>
    );
}

export default EditAutomationGroupDialog;
