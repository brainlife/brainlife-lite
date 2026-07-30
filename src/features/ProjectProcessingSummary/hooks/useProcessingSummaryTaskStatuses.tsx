import { appQueries } from '@/hooks/appQueries';
import { PRIMARY_SERVICES_ONLY_QUERY_FILTER } from '@/hooks/instanceTasksCompositeQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { IApp } from '@/models/App.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { getId } from '@/utils/common';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export type TasksByApp = {
    appName: string;
    service: string;
    app?: IApp;
    tasks: ITask[];
};

function hydrateTasksWithApp(tasks: ITask[], appById: Map<string, IApp>): TasksByApp[] {
    const byAppKey = new Map<string, TasksByApp>();
    for (const task of tasks) {
        const appId = getId(task.config?._app);
        const app = appId ? appById.get(appId) : undefined;
        const service = task.service || 'Unknown';
        const appName = app?.name || service;
        const key = appId || service;
        const existing = byAppKey.get(key) ?? { appName, service, app, tasks: [] };
        existing.tasks.push(task);
        byAppKey.set(key, existing);
    }
    return Array.from(byAppKey.values());
}

function useProcessingSummaryTaskStatuses(groupId: number | undefined) {
    const { data: statusTasks = [], isLoading: tasksLoading } = useQuery(
        taskQueries.filter(
            {
                find: {
                    _group_id: groupId,
                    status: { $in: [ETaskStatus.FAILED, ETaskStatus.FINISHED, ETaskStatus.RUNNING] },
                    service: { ...PRIMARY_SERVICES_ONLY_QUERY_FILTER },
                },
                sort: '-update_date',
                limit: 0,
            },
            groupId != null
        )
    );

    const failedTasks = useMemo(() => statusTasks.filter((task) => task.status === ETaskStatus.FAILED), [statusTasks]);
    const completedTasks = useMemo(
        () => statusTasks.filter((task) => task.status === ETaskStatus.FINISHED),
        [statusTasks]
    );
    const runningTasks = useMemo(
        () => statusTasks.filter((task) => task.status === ETaskStatus.RUNNING),
        [statusTasks]
    );

    const appIds = useMemo(() => {
        const uniqueAppIds = new Set<string>();
        for (const task of statusTasks) {
            const appId = getId(task.config?._app);
            if (appId) uniqueAppIds.add(appId);
        }
        return Array.from(uniqueAppIds);
    }, [statusTasks]);

    const { data: appsData, isLoading: appsLoading } = useQuery(appQueries.byIds.ids(appIds, false));

    const appById = useMemo(() => {
        const map = new Map<string, IApp>();
        for (const app of appsData?.apps ?? []) {
            if (app._id) map.set(app._id, app);
        }
        return map;
    }, [appsData?.apps]);

    const failedGroupsByApp = useMemo(() => hydrateTasksWithApp(failedTasks, appById), [appById, failedTasks]);
    const completedGroupsByApp = useMemo(() => hydrateTasksWithApp(completedTasks, appById), [appById, completedTasks]);
    const runningGroupsByApp = useMemo(() => hydrateTasksWithApp(runningTasks, appById), [appById, runningTasks]);

    return {
        failedTasks,
        completedTasks,
        runningTasks,
        failedGroupsByApp,
        completedGroupsByApp,
        runningGroupsByApp,
        isLoading: tasksLoading || appsLoading,
    };
}

export default useProcessingSummaryTaskStatuses;
