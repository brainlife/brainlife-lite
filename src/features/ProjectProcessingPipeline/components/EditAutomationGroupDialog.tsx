import BaseModal from '@/components/Layout/BaseModal';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { projectQueries } from '@/hooks/projectQueries';
import useUpdateProjectPipelines from '@/hooks/useUpdateProjectPipelines';
import { deleteAutomationGroup, updateAutomationGroup } from '@/hooks/useUpdateProjectPipelines.helpers';
import { Box, Button, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { FormEvent, useEffect, useState } from 'react';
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

    const handleClose = () => {
        if (updatePipelinesIsPending) return;
        onClose();
    };

    const handleSave = (event?: FormEvent) => {
        event?.preventDefault();
        if (!projectId || !project?.pipelines || updatePipelinesIsPending) return;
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
            <BaseModal
                open={isOpen}
                onClose={handleClose}
                maxWidth="xs"
                title="Edit automation group"
                component="form"
                onSubmit={handleSave}
                body={
                    <>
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
                    </>
                }
                actions={
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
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
                                onClick={handleClose}
                                disabled={updatePipelinesIsPending}
                                color="inherit"
                                sx={{ color: 'text.secondary' }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="small"
                                variant="contained"
                                disableElevation
                                disabled={!name.trim()}
                                loading={updatePipelinesIsPending}
                            >
                                Save
                            </Button>
                        </Box>
                    </Box>
                }
            />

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
