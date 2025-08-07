import { getAuth } from '@/Auth';
import { ITaskOutput } from '@/models/Instance.model';
import { Button, ButtonOwnProps } from '@mui/material';
import { useSnackbar } from 'notistack';
import { forwardRef } from 'react';

const DownloadOutputButton = forwardRef(function DownloadOutputButton(
    { taskId, output, children, ...buttonProps }: { taskId?: string; output: ITaskOutput } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const { enqueueSnackbar } = useSnackbar();

    const handleClick = (event: React.MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();
        if (!taskId) return;

        const { jwt } = getAuth();

        let downloadURL = `${import.meta.env.VITE_AMARETTI_API_URL}/task/download/${taskId}/`;
        if (output.subdir) downloadURL += `${output.subdir}/`;
        downloadURL += `?at=${jwt}`;
        document.location = downloadURL;

        enqueueSnackbar({
            message: 'Started download',
            variant: 'info',
        });
    };

    return (
        <Button {...buttonProps} onClick={handleClick} ref={ref}>
            {children}
        </Button>
    );
});

export default DownloadOutputButton;
