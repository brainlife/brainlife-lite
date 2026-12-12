import axiosInstance from '@/app/axios.config';
import { useMutation } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';

interface IS3Folder {
    Name: string;
    Prefix: string;
}

interface IS3Object {
    Key: string;
    LastModified: string;
    Name: string;
    Size: number;
}

interface IS3Response {
    nextContinuationToken?: string;
    folders: IS3Folder[];
    isTruncated: boolean;
    objects: IS3Object[];
    prefix: string;
    search: string | null;
}

function useGetS3Files() {
    const { enqueueSnackbar } = useSnackbar();

    return useMutation({
        mutationFn: async ({
            projectId,
            prefix,
            continuationToken,
        }: {
            projectId: string;
            prefix: string;
            continuationToken: string | null;
        }) => {
            const res = await axiosInstance.get<IS3Response>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}files/${projectId}/${prefix}`,
                {
                    params: {
                        continuationToken: continuationToken ?? undefined,
                        limit: 100,
                    },
                }
            );
            return res.data;
        },
        onError: (error) => {
            enqueueSnackbar({
                message: 'There was an error fetching the requested files',
                variant: 'error',
            });
            console.error(error);
        },
    });
}

export default useGetS3Files;
