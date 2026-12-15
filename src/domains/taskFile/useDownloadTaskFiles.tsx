import { ITaskOutput } from '@/domains/instance/Instance.model';
import { useCallback } from 'react';

function useDownloadTaskFiles(jwt: string | undefined) {
    return useCallback(
        (taskId: string | undefined, output: Pick<ITaskOutput, 'subdir'>) => {
            if (!taskId || !jwt) return false;

            let downloadURL = `${import.meta.env.VITE_AMARETTI_API_URL}/task/download/${taskId}/`;
            if (output.subdir) downloadURL += `${output.subdir}/`;
            downloadURL += `?at=${jwt}`;
            document.location = downloadURL;
            return true;
        },
        [jwt]
    );
}

export default useDownloadTaskFiles;
