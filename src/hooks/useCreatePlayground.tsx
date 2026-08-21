import { IInstance } from '@/models/Instance.model';
import { instanceQueries } from '@/hooks/instanceQueries';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from './projectQueries';
import useCreateInstance from './useCreateInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useCreatePlayground(projectId: string | undefined) {
    const { mutateAsync } = useCreateInstance();
    const queryClient = useQueryClient();
    return useMutation<{ instance: IInstance }, AxiosError, { name?: string } | void, undefined>({
        mutationFn: async (vars) => {
            if (!projectId) throw new Error('no project id');

            const project = await queryClient.fetchQuery({
                ...projectQueries.detail(projectId),
                staleTime: 0,
            });
            if (!project?.group_id) throw new Error('no project group');

            const processName = vars?.name?.trim() || 'Untitled process';

            const instance = await mutateAsync({
                description: processName,
                name: processName,
                groupId: project.group_id,
            });

            return { instance };
        },
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: projectQueries.detail(projectId).queryKey });
            queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });
            queryClient.invalidateQueries({ queryKey: instanceTasksCompositeQueries.all() });
            if (result.instance._id) {
                queryClient.invalidateQueries({
                    queryKey: instanceTasksCompositeQueries.instance.root(),
                });
            }
        },
    });
}

export default useCreatePlayground;
