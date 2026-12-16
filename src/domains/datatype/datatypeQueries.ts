import axiosInstance from '@/app/axios.config';
import { normalizeDatatypeTagList } from './datatypeCompatibility';
import { appQueries } from '@/domains/app/appQueries';
import { IDatatypeWithUIs } from '@/domains/dataset/datasetQueries';
import { IDataType, IDatatypeVisualizerOption } from './Datatype.model';
import { getId } from '@/lib/mongoId';
import { queryOptions } from '@tanstack/react-query';

export type IDatatypesMap = Map<string, { datatype: IDataType; datatypeTags: string[] }>;

const datatypeListSelect = '-readme -bids -samples';

export const datatypeQueries = {
    all: () => ['datatypes'],
    list: (limit = 1000) =>
        queryOptions({
            queryKey: [...datatypeQueries.all(), 'list', limit],
            queryFn: async () => {
                const res = await axiosInstance.get<{
                    count: number;
                    datatypes: (Omit<IDataType, 'datatype_tags'> & { datatype_tags?: string[] })[];
                }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`, {
                    params: {
                        find: {},
                        select: datatypeListSelect,
                        sort: 'name',
                        limit,
                    },
                });
                return [...res.data.datatypes].sort((a, b) =>
                    (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
                );
            },
        }),
    mine: (userSub: string | undefined) => {
        const sub = userSub ?? '';

        return queryOptions({
            queryKey: [...datatypeQueries.all(), 'list', 'mine', sub],
            queryFn: async () => {
                const res = await axiosInstance.get<{
                    count: number;
                    datatypes: (Omit<IDataType, 'datatype_tags'> & { datatype_tags?: string[] })[];
                }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`, {
                    params: {
                        find: JSON.stringify({ admins: sub }),
                        select: datatypeListSelect,
                        limit: 1000,
                    },
                });
                return res.data.datatypes;
            },
            enabled: !!sub,
        });
    },
    detail: (datatypeId: string | undefined) =>
        queryOptions({
            queryKey: [...datatypeQueries.all(), 'detail', datatypeId],
            queryFn: async (): Promise<IDatatypeWithUIs | null> => {
                const res = await axiosInstance.get<{ count: number; datatypes: IDatatypeWithUIs[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                    {
                        params: {
                            find: JSON.stringify({ _id: datatypeId }),
                            populate: 'uis',
                            limit: 1,
                            apps: 'count',
                        },
                    }
                );
                return res.data.datatypes?.[0] ?? null;
            },
            enabled: !!datatypeId,
        }),
    /** One datatype with its visualizers populated (no app count, unlike `detail`). */
    withVisualizers: (datatypeId: string) =>
        queryOptions({
            queryKey: ['pub2-interactive-datatype', datatypeId],
            queryFn: async () => {
                const response = await axiosInstance.get<{ datatypes?: IDataType[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                    { params: { find: JSON.stringify({ _id: datatypeId }), populate: 'uis', limit: 1 } }
                );
                return response.data.datatypes?.[0] || null;
            },
            staleTime: 10 * 60 * 1000,
        }),
    visualizers: () =>
        queryOptions({
            queryKey: [...datatypeQueries.all(), 'visualizers'],
            queryFn: async () => {
                const res = await axiosInstance.get<{ uis?: IDatatypeVisualizerOption[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype/ui`
                );
                return res.data.uis ?? [];
            },
        }),
    datatypeMap: () =>
        queryOptions({
            queryKey: [...datatypeQueries.all(), 'map'],
            queryFn: async ({ client }): Promise<IDatatypesMap> => {
                const [datatypes, apps] = await Promise.all([
                    client.fetchQuery(datatypeQueries.list(1000)),
                    client.fetchQuery(appQueries.inputOutputSummaries()),
                ]);
                const datatypesMap: IDatatypesMap = new Map();
                for (const datatype of datatypes) {
                    if (!datatype?._id) continue;
                    datatypesMap.set(datatype._id, {
                        datatype,
                        datatypeTags: normalizeDatatypeTagList(datatype.datatype_tags),
                    });
                }
                for (const app of apps) {
                    for (const io of [...(app.inputs ?? []), ...(app.outputs ?? [])]) {
                        const datatypeId = getId(io.datatype);
                        if (!datatypeId || !io.datatype_tags?.length) continue;

                        const entry = datatypesMap.get(datatypeId);
                        if (!entry) continue;

                        const tagSet = new Set(entry.datatypeTags);
                        for (const tag of io.datatype_tags) {
                            tagSet.add(tag);
                        }
                        datatypesMap.set(datatypeId, {
                            datatype: entry.datatype,
                            datatypeTags: [...tagSet],
                        });
                    }
                }
                return datatypesMap;
            },
        }),
};
