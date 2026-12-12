import useDownloadTaskFiles from '@/domains/taskFile/useDownloadTaskFiles';
import { ITaskOutput } from '@/domains/instance/Instance.model';
import { Button, ButtonOwnProps } from '@mui/material';
import { forwardRef } from 'react';

const DownloadOutputButton = forwardRef(function DownloadOutputButton(
    { taskId, output, children, ...buttonProps }: { taskId?: string; output: ITaskOutput } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const downloadTaskFiles = useDownloadTaskFiles();

    const handleClick = (event: React.MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();
        downloadTaskFiles(taskId, output);
    };

    return (
        <Button {...buttonProps} onClick={handleClick} ref={ref}>
            {children}
        </Button>
    );
});

export default DownloadOutputButton;
