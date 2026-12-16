import useDownloadTaskFiles from '@/domains/taskFile/useDownloadTaskFiles';
import { ITaskOutput } from '@/domains/instance/Instance.model';
import { Button, ButtonOwnProps } from '@mui/material';
import { useSnackbar } from 'notistack';
import { forwardRef } from 'react';

const DownloadOutputButton = forwardRef(function DownloadOutputButton(
    {
        taskId,
        output,
        token,
        children,
        ...buttonProps
    }: { taskId?: string; output: ITaskOutput; token: string | undefined } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const downloadTaskFiles = useDownloadTaskFiles(token);
    const { enqueueSnackbar } = useSnackbar();

    const handleClick = (event: React.MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();
        if (downloadTaskFiles(taskId, output)) enqueueSnackbar({ message: 'Started download', variant: 'info' });
    };

    return (
        <Button {...buttonProps} onClick={handleClick} ref={ref}>
            {children}
        </Button>
    );
});

export default DownloadOutputButton;
