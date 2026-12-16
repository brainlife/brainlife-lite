import axiosInstance from '@/app/axios.config';
import { isMongoId } from '@/lib/mongoId';
import { queryOptions } from '@tanstack/react-query';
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
        private?: {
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

const USER_SEARCH_RESULT_LIMIT = 200;

export function buildUserSearchParams(query: string): { find: string; limit: number } {
    const pattern = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const findClauses: object[] = [
        { fullname: { $regex: pattern, $options: 'i' } },
        { email: { $regex: pattern, $options: 'i' } },
        { username: { $regex: pattern, $options: 'i' } },
    ];
    if (/^\d+$/.test(query)) {
        findClauses.push({ sub: Number(query) });
    }

    return { find: JSON.stringify({ $or: findClauses }), limit: USER_SEARCH_RESULT_LIMIT };
}

export const queryUsers = async (
    queryParams: object
): Promise<{ count: number; profiles: IBrainlifeLiteProfile[] }> => {
    const response = await axiosInstance.get<{ count: number; profiles: IProfile[] }>(
        `${import.meta.env.VITE_AUTH_API_URL}profile/list`,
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

export const userQueries = {
    all: () => ['user'],
    details: () => [...userQueries.all(), 'details'],
    detail: (userId: string | undefined) =>
        queryOptions({
            queryKey: [...userQueries.all(), userId],
            queryFn: async () => {
                const response = await axiosInstance.get<{ count: number; profiles: IProfile[] }>(
                    `${import.meta.env.VITE_AUTH_API_URL}profile/list`,
                    {
                        params: {
                            find: JSON.stringify(isMongoId(userId) ? { _id: userId } : { sub: userId }),
                            limit: 1,
                        },
                    }
                );
                const profile = response.data.profiles?.[0];
                if (!profile) return null;

                return {
                    ...profile,
                    avatar: profile.email ? `//www.gravatar.com/avatar/${md5(profile.email)}?s=80&d=mp` : undefined,
                } as IBrainlifeLiteProfile;
            },
            enabled: !!userId,
        }),
    byIds: {
        root: () => [...userQueries.all(), 'byIds'],
        ids: (userIds: string[], retrieveAll: boolean) =>
            queryOptions({
                queryKey: [...userQueries.byIds.root(), ...userIds],
                queryFn: async () => {
                    const query = retrieveAll
                        ? { limit: 0 }
                        : { find: JSON.stringify({ sub: { $in: userIds } }), limit: userIds.length };
                    return queryUsers(query);
                },
                enabled: userIds.length > 0 || retrieveAll,
            }),
    },
    search: (query: string) => {
        const trimmedQuery = query.trim();
        return queryOptions({
            queryKey: [...userQueries.all(), 'search', trimmedQuery],
            queryFn: () => queryUsers(buildUserSearchParams(trimmedQuery)),
            enabled: trimmedQuery.length > 0,
        });
    },
};
