import { useAuth } from '@/contexts/AuthContext';
import { ITaskOutput } from '@/domains/instance/Instance.model';
import { useSnackbar } from 'notistack';
import { useCallback } from 'react';

function useDownloadTaskFiles() {
    const { enqueueSnackbar } = useSnackbar();
    const { auth } = useAuth();

    return useCallback(
        (taskId: string | undefined, output: Pick<ITaskOutput, 'subdir'>) => {
            if (!taskId || !auth.jwt) return;

            let downloadURL = `${import.meta.env.VITE_AMARETTI_API_URL}/task/download/${taskId}/`;
            if (output.subdir) downloadURL += `${output.subdir}/`;
            downloadURL += `?at=${auth.jwt}`;
            document.location = downloadURL;

            enqueueSnackbar({
                message: 'Started download',
                variant: 'info',
            });
        },
        [auth.jwt, enqueueSnackbar]
    );
}

export default useDownloadTaskFiles;
