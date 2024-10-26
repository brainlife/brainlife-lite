import axiosInstance from '@/axios.config';
import { ICollection } from '@/models/Collection.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDataladCollectionVersions(path: string | undefined) {
    return useQuery<
        Pick<ICollection, '_id' | 'version'>[],
        AxiosError,
        Pick<ICollection, '_id' | 'version'>[],
        [string, string, string | undefined]
    >({
        queryKey: ['collections', 'path', path],
        queryFn: async () => {
            let parsedPath = path;
            if (parsedPath?.startsWith('OpenNeuro/')) {
                const keyTokens = (parsedPath || '').split('/');
                keyTokens.splice(2, keyTokens.length - 2);
                parsedPath = keyTokens.join('/');
            }

            const res = await axiosInstance.get<Pick<ICollection, '_id' | 'version'>[]>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datalad/datasets`,
                {
                    params: {
                        find: JSON.stringify({
                            removed: false,
                            path: {
                                $regex: `^${parsedPath}`,
                            },
                        }),
                        select: 'version',
                        sort: '-create_date',
                        limit: 0,
                    },
                }
            );

            const actualVersions = res.data.filter((v) => !!v.version);

            return actualVersions.sort((a, b) => (a.version as string).localeCompare(b.version as string));
        },
        enabled: !!path,
    });
}

export default useGetDataladCollectionVersions;
