import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@chakra-ui/react';
import axiosInstance from '@/axios.config';
import { ICreateGroupRequest, IGroup, IProject, ICreateProjectRequest, IProjectDataset } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';

export interface CreateProjectWithDatasetsParams {
    projectData: Omit<ICreateProjectRequest, 'datasets'>;
    datasets: IProjectDataset[];
    createGroupIfNeeded?: ICreateGroupRequest;
}

export function useCreateProjectWithDatasets() {
    const queryClient = useQueryClient();
    const toast = useToast();
    const { auth } = useAuth();

    return useMutation({
        mutationFn: async ({ projectData, datasets, createGroupIfNeeded }: CreateProjectWithDatasetsParams) => {
            let groupId = projectData.group_id;

            if (createGroupIfNeeded) {
                const groupResponse = await axiosInstance.post<IGroup>(
                    `${import.meta.env.VITE_AUTH_API_URL}group`,
                    createGroupIfNeeded
                );
                groupId = groupResponse.data.id;
            }

            const projectWithDatasets: ICreateProjectRequest = {
                ...projectData,
                group_id: groupId,
                datasets,
            };

            const projectResponse = await axiosInstance.post<IProject>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}project`,
                projectWithDatasets
            );
            return projectResponse.data;
        },
        onSuccess: (newProject: IProject) => {
            const userSub = auth.payload.sub?.toString();
            const queryKey = projectQueries.list.userProjects(userSub).queryKey;
            const queryData = queryClient.getQueryData<IProject[]>(queryKey);
            if (queryData) {
                queryClient.setQueryData(queryKey, [...queryData, newProject]);
            }
            queryClient.invalidateQueries({
                queryKey: [...projectQueries.list.root(), 'myprojects-paginated', userSub ?? ''],
            });

            toast({
                title: 'Project Created',
                description: `Successfully created project "${newProject.name}" with selected datasets`,
                status: 'success',
                duration: 3000,
                isClosable: true,
            });
        },
        onError: (error: Error) => {
            toast({
                title: 'Failed to Create Project',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        },
    });
}
