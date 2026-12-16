import ConfirmationDialog from '@/ui/ConfirmationDialog';
import AddDataModal from '@/composites/AddDataModal';
import ProcessEditorAddAppModal from '@/composites/ProcessEditorAddAppModal/ProcessEditorAddAppModal';
import { ProcessGraph, ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { useAuth } from '@/app/AuthContext';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import useDeleteInstance from '@/domains/instance/useDeleteInstance';
import { IInstance, ITask } from '@/domains/instance/Instance.model';
import { Box, Button, Stack } from '@mui/material';
import { Database, EditIcon, LayoutGrid, PlusIcon, Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { ReactNode, useMemo, useState } from 'react';

function SidePanelContentsActions({
    instance,
    graph,
    tasksById,
    isLoading,
}: {
    instance: IInstance | undefined;
    graph: ProcessGraph;
    tasksById: Map<string, ITask>;
    isLoading: boolean;
}) {
    const instanceId = instance?._id;
    const { goToProcessEditor, closeProcessesSidePanel } = useProjectProcessingNavigation();
    const { auth, refreshJwt } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteInstance, isPending: deleteIsPending } = useDeleteInstance();

    const [addAppOpen, setAddAppOpen] = useState(false);
    const [addDataOpen, setAddDataOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const dataNodes = useMemo(
        () => graph.nodes.filter((node): node is ProcessGraphDataNode => node.kind === 'data'),
        [graph.nodes]
    );

    const actionsDisabled = !instanceId || deleteIsPending;

    const handleDelete = (ok: boolean) => {
        if (!ok || !instanceId) {
            setDeleteOpen(false);
            return;
        }

        deleteInstance(
            { instanceId },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Process deleted' });
                    closeProcessesSidePanel();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error deleting the process' });
                },
                onSettled: () => {
                    setDeleteOpen(false);
                },
            }
        );
    };

    const actions: { label: string; icon: ReactNode; onClick: () => void; color?: 'error' }[] = [
        {
            label: 'Quick add app',
            icon: (
                <Box sx={{ position: 'relative', display: 'inline-flex', width: 16, height: 16 }}>
                    <LayoutGrid size={14} />
                    <PlusIcon
                        size={9}
                        strokeWidth={3}
                        style={{
                            position: 'absolute',
                            left: 13,
                        }}
                    />
                </Box>
            ),
            onClick: () => setAddAppOpen(true),
        },
        {
            label: 'Quick add data',
            icon: (
                <Box sx={{ position: 'relative', display: 'inline-flex', width: 16, height: 16 }}>
                    <Database size={14} />
                    <PlusIcon
                        size={9}
                        strokeWidth={3}
                        style={{
                            position: 'absolute',
                            left: 13,
                        }}
                    />
                </Box>
            ),
            onClick: () => setAddDataOpen(true),
        },
        {
            label: 'Editor',
            icon: <EditIcon size={14} />,
            onClick: () => {
                if (!instanceId) return;
                goToProcessEditor(instanceId);
            },
        },
        {
            label: 'Delete',
            icon: <Trash2 size={14} />,
            onClick: () => setDeleteOpen(true),
            color: 'error',
        },
    ];

    return (
        <>
            <Stack direction="row" alignItems="center" gap={0.5} sx={{ flexWrap: 'wrap' }}>
                {actions.map((action) => (
                    <Button
                        key={action.label}
                        size="small"
                        aria-label={action.label}
                        disabled={actionsDisabled}
                        color={action.color}
                        sx={{ typography: 'body2', px: 1.5, py: 0.5 }}
                        variant="contained"
                        onClick={action.onClick}
                        startIcon={action.icon}
                    >
                        {action.label}
                    </Button>
                ))}
            </Stack>

            {instance && !isLoading && (
                <ProcessEditorAddAppModal
                    instance={instance}
                    isOpen={addAppOpen}
                    onClose={() => setAddAppOpen(false)}
                    dataNodes={dataNodes}
                    tasksById={tasksById}
                    userId={auth.payload.sub?.toString()}
                    onAdded={goToProcessEditor}
                />
            )}
            <AddDataModal
                instanceId={instanceId || ''}
                isOpen={addDataOpen}
                onClose={() => setAddDataOpen(false)}
                userId={auth.payload.sub?.toString()}
                token={auth.jwt}
                refreshJwt={refreshJwt}
            />
            <ConfirmationDialog
                isOpen={deleteOpen}
                isLoading={deleteIsPending}
                onClose={handleDelete}
                title="Are you sure you want to delete this process?"
                modalContent="Process will be deleted permanently. This cannot be undone"
            />
        </>
    );
}

export default SidePanelContentsActions;
