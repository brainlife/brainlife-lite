import axiosInstance from '@/app/axios.config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IProfile, userQueries } from './userQueries';

interface UpdateUserProfileParams {
    profile: {
        private: {
            agreements: { [key: string]: boolean };
        };
    };
}

function useUpdateUserProfile({ userId, onError }: { userId: string; onError?: (error: AxiosError) => void }) {
    const queryClient = useQueryClient();

    return useMutation<IProfile, AxiosError, UpdateUserProfileParams>({
        mutationFn: async ({ profile }) => {
            const response = await axiosInstance.patch<IProfile>(`${import.meta.env.VITE_AUTH_API_URL}profile`, {
                profile,
            });
            return response.data;
        },
        onSuccess: (res) => {
            const cached = queryClient.getQueryData(userQueries.detail(userId).queryKey);
            if (!cached) return;

            queryClient.setQueryData(userQueries.detail(userId).queryKey, {
                ...cached,
                ...res,
            });
        },
        onError: (error) => {
            console.error(error);
            onError?.(error);
        },
    });
}

export default useUpdateUserProfile;
