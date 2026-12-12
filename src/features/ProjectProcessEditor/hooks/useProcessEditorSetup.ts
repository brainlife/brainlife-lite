import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { taskQueries } from '@/domains/task/taskQueries';
import { ITask } from '@/domains/instance/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { collectDatasetIdsFromTasks } from './useProcessEditorGraph.graph';

/**
 * This hook is in charge of making the basic queries to retrieve the data needed to build the process editor graph.
 * It is also used to setup the ProcessEditorAddAppModal
 */
function useProcessEditorSetup(instanceId: string | undefined) {
    const {
        data: tasks,
        isLoading: tasksIsLoading,
        isError: tasksIsError,
    } = useQuery(taskQueries.byInstanceId.liveTasks(instanceId));
    const { data: datatypesMap, isLoading: datatypesIsLoading } = useQuery(datatypeQueries.datatypeMap());

    const datasetIds = useMemo(() => collectDatasetIdsFromTasks(tasks ?? []), [tasks]);
    const { data: datasets, isLoading: datasetsIsLoading } = useQuery(datasetQueries.byIds.ids(datasetIds));

    const tasksById = useMemo(() => {
        const map = new Map<string, ITask>();
        (tasks ?? []).forEach((task) => {
            if (task._id) map.set(task._id, task);
        });
        return map;
    }, [tasks]);

    const datasetsWaiting = datasetIds.length > 0 && datasetsIsLoading;

    return {
        tasks,
        datatypesMap,
        datasets,
        tasksById,
        isLoading: tasksIsLoading || datasetsWaiting || datatypesIsLoading,
        isError: tasksIsError,
    };
}

export default useProcessEditorSetup;
