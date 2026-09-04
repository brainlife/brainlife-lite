import { resourceQueries } from '@/hooks/resourceQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { IProject } from '@/models/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export type ResourceInUseGroup = {
    resourceId: string;
    resourceName: string;
    tasks: ITask[];
};

const IGNORED_RESOURCE_IDS = new Set([
    '5979f579abf0be0023d11be4', // brainlife uploader
    '5a74dbd081ba9100344fd2a2', // stager
    '5e8694ae93735e7f24d2b3fa', // archiver
]);

const RESOURCE_TASK_STATUSES = [
    ETaskStatus.FINISHED,
    ETaskStatus.RUNNING,
    ETaskStatus.RUNNING_SYNC,
    ETaskStatus.FAILED,
];

function useProcessingSummaryResources(project: IProject | null | undefined) {
    const groupId = project?.group_id;

    const { data: projectTasks = [], isLoading: tasksLoading } = useQuery(
        taskQueries.filter(
            {
                find: {
                    _group_id: groupId,
                    status: { $in: RESOURCE_TASK_STATUSES },
                },
                sort: '-update_date',
                limit: 0,
            },
            groupId != null
        )
    );

    const resourceIds = useMemo(() => {
        const ids = new Set<string>();

        for (const resource of project?.stats?.resources ?? []) {
            const resourceId = resource.resource_id;
            if (resourceId && !IGNORED_RESOURCE_IDS.has(resourceId)) {
                ids.add(resourceId);
            }
        }

        for (const task of projectTasks) {
            const resourceId = task.resource_id;
            if (resourceId && !IGNORED_RESOURCE_IDS.has(resourceId)) {
                ids.add(resourceId);
            }
        }

        return Array.from(ids);
    }, [project?.stats?.resources, projectTasks]);

    const { data: resourcesData, isLoading: resourcesLoading } = useQuery(resourceQueries.resource.byIds(resourceIds));

    const resourceNameById = useMemo(() => {
        const map = new Map<string, string>();

        for (const resource of resourcesData?.resources ?? []) {
            if (resource._id && resource.name) {
                map.set(resource._id, resource.name);
            }
        }

        return map;
    }, [resourcesData?.resources]);

    const resourcesInUse = useMemo((): ResourceInUseGroup[] => {
        const tasksByResourceId = new Map<string, ITask[]>();

        for (const resourceId of resourceIds) {
            tasksByResourceId.set(resourceId, []);
        }

        for (const task of projectTasks) {
            const resourceId = task.resource_id;
            if (!resourceId || IGNORED_RESOURCE_IDS.has(resourceId)) continue;
            const tasks = tasksByResourceId.get(resourceId) ?? [];
            tasks.push(task);
            tasksByResourceId.set(resourceId, tasks);
        }

        return resourceIds.map((resourceId) => ({
            resourceId,
            resourceName: resourceNameById.get(resourceId) || resourceId,
            tasks: tasksByResourceId.get(resourceId) ?? [],
        }));
    }, [projectTasks, resourceIds, resourceNameById]);

    return {
        resourcesInUse,
        isLoading: (groupId != null && tasksLoading) || (resourceIds.length > 0 && resourcesLoading),
    };
}

export default useProcessingSummaryResources;
