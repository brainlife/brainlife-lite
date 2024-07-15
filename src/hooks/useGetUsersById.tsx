import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IBrainlifeLiteProfile, IProfile } from '@hooks/useGetUserById';
import axiosInstance from '@/axios.config';
import md5 from 'md5';

export const queryUsers: (
    queryParams: object
) => Promise<AxiosResponse<{ count: number; profiles: IBrainlifeLiteProfile[] }>> = async (queryParams) => {
    const response = await axiosInstance.get<{ count: number; profiles: IProfile[] }>(
        `${import.meta.env.VITE_AUTH_API_URL}/profile/list`,
        {
            params: queryParams,
        }
    );
    const count = response.data.count;
    if (count === 0) return response;

    const profilesWithAvatar: IBrainlifeLiteProfile[] = [...response.data.profiles].map((profile) => {
        if (!profile.email) {
            return { ...profile, avatar: undefined };
        } else {
            return { ...profile, avatar: `//www.gravatar.com/avatar/${md5(profile.email)}?s=25&d=mp` };
        }
    });
    response.data.profiles = profilesWithAvatar;
    return response;
};

function useGetUsersById(userIds: string[], retrieveAll: boolean) {
    return useQuery<
        AxiosResponse<{ count: number; profiles: IProfile[] }>,
        AxiosError,
        { count: number; profiles: IBrainlifeLiteProfile[] },
        string[]
    >({
        queryKey: ['user', ...userIds],
        queryFn: async () => {
            const query = retrieveAll ? { limit: 0 } : { find: JSON.stringify({ sub: { $in: userIds } }) };

            return queryUsers(query);
        },
        select: (data) => {
            const profilesObject = data.data;
            return profilesObject || { count: 0, profiles: [] };
        },
        enabled: userIds.length > 0 || retrieveAll,
    });
}

export default useGetUsersById;
