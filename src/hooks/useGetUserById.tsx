import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';
import md5 from 'md5';

export interface IProfile {
    profile?: {
        public?: {
            institution?: string;
            bio?: string;
            lat?: number;
            lng?: number;
            position?: string;
            showOnMap?: boolean;
        };
        private: {
            position?: string;
            purpose?: string;
            notification?: {
                newsletter_general?: boolean;
                process_sound?: boolean;
            };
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
        gituhb_login?: string;
        google_login?: string;
        orcid_login?: string;
    };
    active?: boolean;
    email?: string;
}

export type IBrainlifeLiteProfile = IProfile & { avatar?: string };

function useGetUserById(userId: string | undefined) {
    return useQuery<
        AxiosResponse<{ count: number; profiles: IProfile[] }>,
        AxiosError,
        IBrainlifeLiteProfile | undefined,
        [string, string | undefined]
    >({
        queryKey: ['user', userId],
        queryFn: async () => {
            const response = await axiosInstance.get<{ count: number; profiles: IProfile[] }>(
                `${import.meta.env.VITE_AUTH_API_URL}profile/list`,
                {
                    params: {
                        find: JSON.stringify({ sub: userId }),
                        limit: 1,
                    },
                }
            );
            const count = response.data.count;
            if (count === 0) return response;

            const profilesWithAvatar: IBrainlifeLiteProfile[] = [...response.data.profiles].map((profile) => {
                if (!profile.email) {
                    return { ...profile, avatar: undefined };
                } else {
                    return { ...profile, avatar: `//www.gravatar.com/avatar/${md5(profile.email)}?s=3000&d=mp` };
                }
            });
            response.data.profiles = profilesWithAvatar;
            return response;
        },
        select: (data) => {
            const profilesObject = data.data;
            if (profilesObject.count < 1 || profilesObject.profiles.length < 1) {
                return undefined;
            } else {
                return profilesObject.profiles[0];
            }
        },
        enabled: !!userId,
    });
}

export default useGetUserById;
