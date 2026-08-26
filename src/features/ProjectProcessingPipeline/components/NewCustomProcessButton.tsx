import useCreatePlayground from '@/hooks/useCreatePlayground';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { Button, ButtonProps } from '@mui/material';
import { useSnackbar } from 'notistack';
import { MouseEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import CreateProcessModal from './CreateProcessModal';

type NewCustomProcessButtonProps = Omit<ButtonProps, 'onClick'>;

function NewCustomProcessButton({
    children = 'New Custom Process',
    disabled,
    ...buttonProps
}: NewCustomProcessButtonProps) {
    const { projectId } = useParams<{ projectId: string }>();
    const { goToProcessPlayground } = useProjectProcessingNavigation();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: createPlayground, isPending } = useCreatePlayground(projectId);
    const [createProcessModalOpen, setCreateProcessModalOpen] = useState(false);

    const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        setCreateProcessModalOpen(true);
    };

    const handleCreateProcess = (name: string) => {
        createPlayground(
            { name },
            {
                onSuccess: (result) => {
                    setCreateProcessModalOpen(false);
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Process created',
                    });
                    if (result.instance._id) {
                        goToProcessPlayground(result.instance._id);
                    }
                },
                onError: (err) => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error creating the process',
                    });
                    console.error(err);
                },
            }
        );
    };

    return (
        <>
            <Button {...buttonProps} disabled={disabled || isPending} loading={isPending} onClick={handleOpen}>
                {children}
            </Button>
            <CreateProcessModal
                open={createProcessModalOpen}
                isLoading={isPending}
                onClose={() => setCreateProcessModalOpen(false)}
                onSubmit={handleCreateProcess}
            />
        </>
    );
}

export default NewCustomProcessButton;
