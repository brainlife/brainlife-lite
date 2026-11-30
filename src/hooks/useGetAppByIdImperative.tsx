import { IAppWithInputOutputDatatypes } from '@/models/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { appQueries, getAppByIdHelper } from './appQueries';

function useGetAppByIdImperative() {
    const queryClient = useQueryClient();

    return useMutation<
        IAppWithInputOutputDatatypes | null,
        AxiosError,
        string | undefined,
        [string, string | undefined]
    >({
        mutationFn: async (appId: string | undefined) => getAppByIdHelper(appId),
        onSuccess: (data) => {
            if (data !== null) {
                queryClient.setQueryData(appQueries.detail(data?._id).queryKey, data);
            }
        },
    });
}

export default useGetAppByIdImperative;
