import ConfirmationDialog from '@/components/ConfirmationDialog';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import ProjectAnalysisListItemButton from '@features/ProjectAnalyses/components/ProjectAnalysisListItemButton';
import ProjectAnalysisListItemModalEdit from '@features/ProjectAnalyses/components/ProjectAnalysisListItemModalEdit';
import useDeleteTaskById from '@hooks/useDeleteTaskById';
import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import ProjectAnalysisListItemAlert from './ProjectAnalysisListItemAlert';

function ProjectAnalysisListItem({ _id, create_date, name, desc, status, status_msg }: ITask) {
    const { enqueueSnackbar } = useSnackbar();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const { mutate, isPending } = useDeleteTaskById();

    const createdString = useMemo(() => {
        const date = new Date(create_date || '');
        if (Number.isNaN(date.getTime())) return undefined;
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    }, [create_date]);

    const handleDeleteTask = (ok: boolean) => {
        if (!ok || !_id) {
            setConfirmationModalIsOpen(false);
            return;
        }

        mutate(
            { taskId: _id },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Analysis deleted' });
                    setConfirmationModalIsOpen(false);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error deleting this analysis' });
                },
            }
        );
    };

    return (
        <Paper
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                    borderColor: 'primary.light',
                    boxShadow: 1,
                },
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2,
                    p: { xs: 1.5, sm: 2 },
                    flexDirection: { xs: 'column', sm: 'row' },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0, width: '100%' }}>
                    <ProjectAnalysisListItemButton taskId={_id} status={status as ETaskStatus} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                            variant="subtitle1"
                            sx={{ fontWeight: 600, lineHeight: 1.3, wordBreak: 'break-word' }}
                        >
                            {name}
                        </Typography>
                        {desc && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    mt: 0.25,
                                    lineHeight: 1.55,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                }}
                            >
                                {desc}
                            </Typography>
                        )}
                        {createdString && (
                            <Chip
                                size="small"
                                icon={<Calendar size={12} />}
                                label={`Created ${createdString}`}
                                sx={{ mt: 1, height: 22, fontSize: '0.6875rem' }}
                            />
                        )}
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                mt: 1,
                                fontFamily: 'monospace',
                                fontSize: '0.7rem',
                                bgcolor: 'grey.50',
                                p: 1,
                                borderRadius: 2,
                            }}
                        >
                            {status_msg}
                        </Typography>
                    </Box>
                </Box>

                <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{ flexShrink: 0, alignSelf: { xs: 'flex-end', sm: 'center' } }}
                >
                    <ProjectAnalysisListItemModalEdit
                        isOpen={showEditModal}
                        taskId={_id}
                        onClose={() => setShowEditModal(false)}
                    />
                    <Tooltip title="Edit">
                        <IconButton size="small" aria-label="Edit analysis" onClick={() => setShowEditModal(true)}>
                            <Pencil size={16} />
                        </IconButton>
                    </Tooltip>
                    <ConfirmationDialog
                        title="Delete this analysis?"
                        modalContent="This action cannot be undone."
                        isOpen={confirmationModalIsOpen}
                        onClose={handleDeleteTask}
                        isLoading={isPending}
                        okButtonText="Delete"
                    />
                    <Tooltip title="Delete">
                        <IconButton
                            size="small"
                            color="error"
                            aria-label="Delete analysis"
                            onClick={() => setConfirmationModalIsOpen(true)}
                        >
                            <Trash2 size={16} />
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Box>
            {/* <ProjectAnalysisListItemAlert status={status} status_msg={status_msg} /> */}
        </Paper>
    );
}

export default ProjectAnalysisListItem;
