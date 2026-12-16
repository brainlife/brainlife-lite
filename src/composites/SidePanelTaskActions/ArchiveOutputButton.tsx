import useArchiveDataset from '@/domains/dataset/useArchiveDataset';
import { Button, ButtonOwnProps } from '@mui/material';
import { useSnackbar } from 'notistack';
import { forwardRef } from 'react';

const ArchiveOutputButton = forwardRef(function ArchiveOutputButton(
    {
        projectId,
        outputId,
        taskId,
        desc = '',
        children,
        ...buttonProps
    }: {
        projectId: string | undefined;
        outputId: string | undefined;
        taskId: string | undefined;
        desc?: string;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const { mutate, isPending } = useArchiveDataset();
    const { enqueueSnackbar } = useSnackbar();

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (!projectId || !outputId || !taskId) throw new Error('Missing projectId, outputId or taskId');

        enqueueSnackbar({
            message: 'Archiving data',
            variant: 'info',
        });
        mutate(
            {
                projectId: projectId,
                outputId: outputId,
                taskId: taskId,
                desc: desc,
            },
            {
                onSuccess: () => {},
                onError: () => {
                    enqueueSnackbar({
                        message: 'There was an error archiving the datsaet',
                        variant: 'error',
                    });
                },
            }
        );
    };

    return (
        <Button {...buttonProps} onClick={handleClick} loading={isPending} ref={ref}>
            {children}
        </Button>
    );
});

export default ArchiveOutputButton;
