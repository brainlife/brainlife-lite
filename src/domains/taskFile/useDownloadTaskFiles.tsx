import { useAuth } from '@/app/AuthContext';
import { ITaskOutput } from '@/domains/instance/Instance.model';
import { useCallback } from 'react';

function useDownloadTaskFiles() {
    const { auth } = useAuth();

    return useCallback(
        (taskId: string | undefined, output: Pick<ITaskOutput, 'subdir'>) => {
            if (!taskId || !auth.jwt) return false;

            let downloadURL = `${import.meta.env.VITE_AMARETTI_API_URL}/task/download/${taskId}/`;
            if (output.subdir) downloadURL += `${output.subdir}/`;
            downloadURL += `?at=${auth.jwt}`;
            document.location = downloadURL;
            return true;
        },
        [auth.jwt]
    );
}

export default useDownloadTaskFiles;
