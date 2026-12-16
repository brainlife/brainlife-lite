import ConfirmationDialog from '@/ui/ConfirmationDialog';
import AddDataModal from '@/composites/AddDataModal';
import ProcessEditorAddAppModal from '@/composites/ProcessEditorAddAppModal/ProcessEditorAddAppModal';
import { useAuth } from '@/app/AuthContext';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import CreateProcessModal from '@/domains/instance/CreateProcessModal';
import useDeleteInstance from '@/domains/instance/useDeleteInstance';
import useUpdateInstanceById from '@/domains/instance/useUpdateInstanceById';
import { IInstance, ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { Box, Button, IconButton, Typography } from '@mui/material';
import { Pencil, Plus, Trash } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';

function ProcessEditorActions({
    instance,
    dataNodes,
    tasksById,
}: {
    instance: IInstance;
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
}) {
    const instanceId = instance._id;
    const { auth, refreshJwt } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const { goToProcesses, goToProcessEditor } = useProjectProcessingNavigation();
    const { mutate: deleteInstance, isPending: deleteInstanceIsPending } = useDeleteInstance();
    const { mutate: updateInstance, isPending: renameIsPending } = useUpdateInstanceById();
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);
    const [renameOpen, setRenameOpen] = useState(false);

    const processName = instance.desc || instance.name || 'Process';

    const handleRename = (name: string) => {
        if (!instanceId) return;
        updateInstance(
            { ...instance, desc: name },
            {
                onSuccess: () => {
                    setRenameOpen(false);
                    enqueueSnackbar({ variant: 'success', message: 'Process renamed' });
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error renaming the process' });
                },
            }
        );
    };

    const handleDelete = (ok: boolean) => {
        if (!ok || !instanceId) {
            setDeleteDialogIsOpen(false);
            return;
        }
        deleteInstance(
            { instanceId },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Process deleted' });
                    goToProcesses();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error' });
                },
                onSettled: () => {
                    setDeleteDialogIsOpen(false);
                },
            }
        );
    };

    return (
        <Box
            sx={{
                px: 2,
                py: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                flexShrink: 0,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, flexShrink: 1 }}>
                <Typography variant="h6" noWrap>
                    {processName}
                </Typography>
                <IconButton
                    size="small"
                    aria-label="Rename"
                    disabled={!instanceId || renameIsPending}
                    onClick={() => setRenameOpen(true)}
                >
                    <Pencil size={16} />
                </IconButton>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
                <AddDataModal
                    instanceId={instanceId || ''}
                    isOpen={addDataModalIsOpen}
                    onClose={() => setAddDataModalIsOpen(false)}
                    userId={auth.payload.sub?.toString()}
                    token={auth.jwt}
                    refreshJwt={refreshJwt}
                />
                <ProcessEditorAddAppModal
                    instance={instance}
                    dataNodes={dataNodes}
                    tasksById={tasksById}
                    isOpen={addAppModalIsOpen}
                    onClose={() => setAddAppModalIsOpen(false)}
                    userId={auth.payload.sub?.toString()}
                    onAdded={goToProcessEditor}
                />
                <CreateProcessModal
                    open={renameOpen}
                    isLoading={renameIsPending}
                    initialName={instance.desc || instance.name || ''}
                    title="Rename process"
                    submitLabel="Rename"
                    description={
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }} gutterBottom>
                            Choose a name so you can find this process later.
                        </Typography>
                    }
                    onClose={() => setRenameOpen(false)}
                    onSubmit={handleRename}
                />
                <ConfirmationDialog
                    isLoading={deleteInstanceIsPending}
                    title="Are you sure you want to delete this process?"
                    modalContent="Process will be deleted permanently. This cannot be undone"
                    isOpen={deleteDialogIsOpen}
                    onClose={handleDelete}
                />
                <Button size="small" onClick={() => setAddDataModalIsOpen(true)}>
                    <Plus size={16} style={{ marginRight: 8 }} />
                    Add Data
                </Button>
                <Button size="small" onClick={() => setAddAppModalIsOpen(true)}>
                    <Plus size={16} style={{ marginRight: 8 }} />
                    Add App
                </Button>
                <Button size="small" color="error" variant="outlined" onClick={() => setDeleteDialogIsOpen(true)}>
                    <Trash size={16} style={{ marginRight: 8 }} />
                    Delete Process
                </Button>
            </Box>
        </Box>
    );
}

export default ProcessEditorActions;
