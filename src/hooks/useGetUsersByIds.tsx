import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';

export interface IProfile {
    profile?: {
        public?: {
            institution?: string;
            bio?: string;
        };
        private: {
            position?: string;
            purpose?: string;
            aup?: string;
            agreements?: {
                [key: string]: boolean;
            };
        };
    };
    _id?: string;
    sub?: number;
    username?: string;
    fullname?: string;
    times?: {
        register?: string;
        confirm_email?: string;
        local_login?: string;
    };
    active?: boolean;
}

function useGetUserById(userId: string) {
    return useQuery<AxiosResponse<{ count: number; profiles: IProfile[] }>, AxiosError, IProfile, string[]>({
        queryKey: ['users', userId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_AUTH_URL}/profile/list?find=${userId}`);
        },
        select: (data) => data.data.profiles[0],
    });
}

export default useGetUserById;
