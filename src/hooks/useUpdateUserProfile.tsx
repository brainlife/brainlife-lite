import axiosInstance from '@/axios.config';
import { useAuth } from '@/contexts/AuthContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IProfile, userQueries } from './userQueries';
import { useSnackbar } from 'notistack';

interface UpdateUserProfileParams {
    profile: {
        private: {
            agreements: { [key: string]: boolean };
        };
    };
}

function useUpdateUserProfile() {
    const queryClient = useQueryClient();
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString() || '';
    const { enqueueSnackbar } = useSnackbar();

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
            enqueueSnackbar('There was an error updating your profile', { variant: 'error' });
            console.error(error);
        },
    });
}

export default useUpdateUserProfile;
