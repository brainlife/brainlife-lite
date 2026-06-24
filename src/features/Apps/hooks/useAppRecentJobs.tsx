import { appQueries } from '@/hooks/appQueries';
import { instanceQueries } from '@/hooks/instanceQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
import { ITask } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export type IAppRecentJobProject = Pick<IProject, '_id' | 'name'>;

function useAppRecentJobs(appId: string | undefined) {
    const { data: tasks, isLoading: tasksLoading, isError: tasksError } = useQuery(appQueries.recentTasks(appId));

    const instanceIds = useMemo(
        () => [...new Set((tasks ?? []).map((task) => task.instance_id).filter((id): id is string => !!id))],
        [tasks]
    );

    const { data: instances, isLoading: instancesLoading } = useQuery(
        instanceQueries.filter(
            {
                find: { _id: { $in: instanceIds } },
                limit: 0,
            },
            instanceIds.length > 0
        )
    );

    const groupIds = useMemo(
        () => [...new Set((instances ?? []).map((instance) => instance.group_id).filter((id): id is number => !!id))],
        [instances]
    );

    const { data: projects, isLoading: projectsLoading } = useQuery(projectQueries.byGroupIds.ids(groupIds));

    const instanceProjectMap = useMemo(() => {
        const projectByGroupId = new Map((projects ?? []).map((project) => [project.group_id, project]));
        const map = new Map<string, IAppRecentJobProject>();

        instances?.forEach((instance) => {
            if (!instance._id || instance.group_id === undefined) return;
            const project = projectByGroupId.get(instance.group_id);
            if (project) {
                map.set(instance._id, { _id: project._id, name: project.name });
            }
        });

        return map;
    }, [instances, projects]);

    const getProjectForTask = (task: ITask): IAppRecentJobProject | undefined => {
        const configProject = task.config?.project;
        if (configProject?._id && configProject.name) {
            return { _id: configProject._id, name: configProject.name };
        }
        if (task.instance_id) {
            return instanceProjectMap.get(task.instance_id);
        }
        return undefined;
    };

    return {
        tasks,
        getProjectForTask,
        isLoading: tasksLoading || instancesLoading || projectsLoading,
        isError: tasksError,
    };
}

export default useAppRecentJobs;
