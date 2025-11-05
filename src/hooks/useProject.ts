import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@chakra-ui/react';
import { groupApi, projectApi } from '@/services/project.service';
import { IGroup, ICreateGroupRequest, IProject, ICreateProjectRequest, IProjectDataset } from '@/models/Project.model';

// Query keys for cache management
export const projectQueryKeys = {
    groups: ['groups'] as const,
    userGroups: ['groups', 'user'] as const,
    projects: ['projects'] as const,
    userProjects: ['projects', 'user'] as const,
    project: (id: string) => ['projects', id] as const,
};

// Groups hooks
export function useUserGroups() {
    // Check if JWT token exists
    const jwt = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;

    return useQuery({
        queryKey: projectQueryKeys.userGroups,
        queryFn: async () => {
            const result = await groupApi.getUserGroups();
            if (result.error) {
                throw new Error(result.error);
            }
            return result.data || [];
        },
        enabled: !!jwt, // Only run query if JWT exists
    });
}

export function useCreateGroup() {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: async (groupData: ICreateGroupRequest) => {
            const result = await groupApi.createGroup(groupData);
            if (result.error) {
                throw new Error(result.error);
            }
            return result.data!;
        },
        onSuccess: (newGroup: IGroup) => {
            // Update the cache with the new group
            queryClient.setQueryData(projectQueryKeys.userGroups, (old: IGroup[] | undefined) => {
                return old ? [...old, newGroup] : [newGroup];
            });

            toast({
                title: 'Group Created',
                description: `Successfully created group "${newGroup.name}"`,
                status: 'success',
                duration: 3000,
                isClosable: true,
            });
        },
        onError: (error: Error) => {
            toast({
                title: 'Failed to Create Group',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        },
    });
}

// Projects hooks
export function useUserProjects() {
    // Check if JWT token exists
    const jwt = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;

    return useQuery({
        queryKey: projectQueryKeys.userProjects,
        queryFn: async () => {
            const result = await projectApi.getUserProjects();
            if (result.error) {
                throw new Error(result.error);
            }
            return result.data || [];
        },
        enabled: !!jwt, // Only run query if JWT exists
    });
}

export function useProject(projectId: string) {
    return useQuery({
        queryKey: projectQueryKeys.project(projectId),
        queryFn: async () => {
            const result = await projectApi.getProject(projectId);
            if (result.error) {
                throw new Error(result.error);
            }
            return result.data!;
        },
        enabled: !!projectId,
    });
}

export interface CreateProjectWithDatasetsParams {
    projectData: Omit<ICreateProjectRequest, 'datasets'>;
    datasets: IProjectDataset[];
    createGroupIfNeeded?: ICreateGroupRequest;
}

export function useCreateProjectWithDatasets() {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: async ({ projectData, datasets, createGroupIfNeeded }: CreateProjectWithDatasetsParams) => {
            let groupId = projectData.group_id;

            // If we need to create a group first, do that
            if (createGroupIfNeeded) {
                const groupResult = await groupApi.createGroup(createGroupIfNeeded);
                if (groupResult.error) {
                    throw new Error(`Failed to create group: ${groupResult.error}`);
                }
                groupId = groupResult.data!.id;
            }

            // Create the project with the datasets
            const projectWithDatasets: ICreateProjectRequest = {
                ...projectData,
                group_id: groupId,
                datasets,
            };

            const result = await projectApi.createProject(projectWithDatasets);
            if (result.error) {
                throw new Error(result.error);
            }
            return result.data!;
        },
        onSuccess: (newProject: IProject) => {
            // Update the cache with the new project
            queryClient.setQueryData(projectQueryKeys.userProjects, (old: IProject[] | undefined) => {
                return old ? [...old, newProject] : [newProject];
            });

            // Invalidate and refetch related queries
            queryClient.invalidateQueries({ queryKey: projectQueryKeys.userGroups });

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

export function useCreateProject() {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: async (projectData: ICreateProjectRequest) => {
            const result = await projectApi.createProject(projectData);
            if (result.error) {
                throw new Error(result.error);
            }
            return result.data!;
        },
        onSuccess: (newProject: IProject) => {
            // Update the cache with the new project
            queryClient.setQueryData(projectQueryKeys.userProjects, (old: IProject[] | undefined) => {
                return old ? [...old, newProject] : [newProject];
            });

            toast({
                title: 'Project Created',
                description: `Successfully created project "${newProject.name}"`,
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
