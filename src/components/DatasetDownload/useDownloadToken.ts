import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';

/** Short-lived token stripped of groups, scopes and profile, safe to put in a URL or copied command. */
function useDownloadToken(enabled: boolean) {
    const { data, isError } = useQuery({
        queryKey: ['download-token'],
        queryFn: async () => {
            const res = await axiosInstance.post<{ jwt: string }>(`${import.meta.env.VITE_AUTH_API_URL}refresh`, {
                gids: [],
                scopes: {},
                clearProfile: true,
            });
            return res.data.jwt;
        },
        enabled,
        retry: false,
        gcTime: 0,
        staleTime: 0,
    });
    return { token: data, isError };
}

export default useDownloadToken;
