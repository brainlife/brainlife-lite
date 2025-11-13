import axiosInstance from '@/axios.config';
import { IBrainlifeLiteProfile, IProfile } from '@hooks/useGetUserById';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import md5 from 'md5';

export const queryUsers: (
    queryParams: object
) => Promise<{ count: number; profiles: IBrainlifeLiteProfile[] }> = async (queryParams) => {
    const response = await axiosInstance.get<{ count: number; profiles: IProfile[] }>(
        `${import.meta.env.VITE_AUTH_API_URL}/profile/list`,
        {
            params: queryParams,
        }
    );
    const count = response.data.count;
    if (count === 0) return response.data;

    const profilesWithAvatar: IBrainlifeLiteProfile[] = [...response.data.profiles].map((profile) => {
        if (!profile.email) {
            return { ...profile, avatar: undefined };
        } else {
            return { ...profile, avatar: `//www.gravatar.com/avatar/${md5(profile.email)}?s=80&d=mp` };
        }
    });
    response.data.profiles = profilesWithAvatar;
    return response.data;
};

function useGetUsersById(userIds: string[], retrieveAll: boolean) {
    return useQuery<
        { count: number; profiles: IProfile[] },
        AxiosError,
        { count: number; profiles: IBrainlifeLiteProfile[] },
        string[]
    >({
        queryKey: ['user', ...userIds],
        queryFn: async () => {
            const query = retrieveAll ? { limit: 0 } : { find: JSON.stringify({ sub: { $in: userIds } }) };

            return queryUsers(query);
        },
        enabled: userIds.length > 0 || retrieveAll,
    });
}

export default useGetUsersById;
