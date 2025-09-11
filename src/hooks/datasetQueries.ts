import axiosInstance from '@/axios.config';
import { IDataset } from '@/models/Dataset.model';
import { queryOptions } from '@tanstack/react-query';

export const datasetQueries = {
    all: () => ['datasets'],
    details: () => [...datasetQueries.all(), 'details'],
    detail: (datasetId: string | undefined) =>
        queryOptions({
            queryKey: [...datasetQueries.details(), datasetId],
            queryFn: async () => {
                const datasetReq = await axiosInstance.get<{ counts: number; datasets: IDataset[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset?`,
                    {
                        params: {
                            find: JSON.stringify({ _id: datasetId }),
                            populate: JSON.stringify([
                                {
                                    path: 'datatype',
                                    populate: {
                                        path: 'uis',
                                        model: 'UIs',
                                    },
                                },
                                { path: 'project' },
                                { path: 'storage_config.project', model: 'Projects', select: 'name' },
                            ]),
                            limit: 1,
                        },
                    }
                );

                return datasetReq.data.datasets?.[0] ?? null;
            },
            enabled: !!datasetId,
        }),
    project: {
        root: () => [...datasetQueries.all(), 'project'],
        id: (projectId: string | undefined, subjectId: string | undefined) =>
            queryOptions({
                queryKey: [...datasetQueries.project.root(), projectId, subjectId],
                queryFn: async () => {
                    const find: { [key: string]: boolean | string } = {
                        removed: false,
                        project: projectId as string,
                    };
                    if (subjectId) {
                        find['meta.subject'] = subjectId;
                    }

                    const res = await axiosInstance.get<{ count: number; size: number; datasets: IDataset[] }>(
                        `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                        {
                            params: {
                                find: JSON.stringify(find),
                                populate: JSON.stringify([
                                    'datatype',
                                    {
                                        path: 'datatype',
                                        populate: {
                                            path: 'uis',
                                            model: 'UIs',
                                        },
                                    },
                                ]),
                                select: 'create_date datatype_tags prov task desc size tags meta.subject meta.session meta.run status removed project storage',
                                limit: 0,
                                sort: 'meta.subject meta.session -create_date',
                            },
                        }
                    );

                    return res.data ?? null;
                },
                refetchOnWindowFocus: false,
                refetchOnMount: false,
                enabled: !!projectId,
            }),
    },
};
