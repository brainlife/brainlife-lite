import { useAuth } from '@/app/AuthContext';
import useDownloadTaskFiles from '@/domains/taskFile/useDownloadTaskFiles';
import { ITaskOutput } from '@/domains/instance/Instance.model';
import { Button, ButtonOwnProps } from '@mui/material';
import { useSnackbar } from 'notistack';
import { forwardRef } from 'react';

const DownloadOutputButton = forwardRef(function DownloadOutputButton(
    { taskId, output, children, ...buttonProps }: { taskId?: string; output: ITaskOutput } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const { auth } = useAuth();
    const downloadTaskFiles = useDownloadTaskFiles(auth.jwt);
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
