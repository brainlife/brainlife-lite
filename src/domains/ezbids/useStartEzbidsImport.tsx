import axiosInstance from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { useMutation } from '@tanstack/react-query';

/**
 * Imports a session converted in ezBIDS into a project the way brainlife.io's older interface does
 * (warehouse-next ui/src/modals/ezbidsimporter.vue): app-bids-import runs on a compute resource, in
 * the project group's "ezbids.<group>" instance, and uploads the session's BIDS folder with the
 * user's token.
 */
export async function startEzbidsImport(project: { _id: string; group_id: number }, sessionId: string) {
    const amaretti = import.meta.env.VITE_AMARETTI_API_URL;
    const name = `ezbids.${project.group_id}`;
    const found = await axiosInstance.get<{ instances: { _id: string }[] }>(`${amaretti}instance`, {
        params: { find: JSON.stringify({ name }) },
    });
    let instance = found.data.instances[0];
    if (!instance) {
        instance = (
            await axiosInstance.post<{ _id: string }>(`${amaretti}instance`, { name, group_id: project.group_id })
        ).data;
    }
    const res = await axiosInstance.post<{ task: ITask }>(`${amaretti}task`, {
        instance_id: instance._id,
        name: `bids-import.${sessionId}`,
        service: 'brainlife/app-bids-import',
        config: { project: project._id, sessionid: sessionId, jwt: localStorage.getItem('jwt') },
    });
    return res.data.task;
}

function useStartEzbidsImport() {
    return useMutation({
        mutationFn: ({ project, sessionId }: { project: { _id: string; group_id: number }; sessionId: string }) =>
            startEzbidsImport(project, sessionId),
    });
}

export default useStartEzbidsImport;
