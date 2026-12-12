import { userQueries } from '@/domains/user/userQueries';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import AvatarProfile, { AvatarProfileDisplayName, IAvatarProfileUser } from './AvatarProfile';

function AvatarProfileList({
    userIds,
    variant = 'default',
    displayName = 'default',
    onDeleteUser,
}: {
    userIds: string[];
    variant?: 'default' | 'dense';
    displayName?: AvatarProfileDisplayName;
    onDeleteUser?: (userId: string) => void;
}) {
    const orderedUserIds = useMemo(() => [...new Set(userIds.filter(Boolean))], [userIds]);
    const queryUserIds = useMemo(() => [...orderedUserIds].sort(), [orderedUserIds]);
    const { data, isLoading, isError } = useQuery(userQueries.byIds.ids(queryUserIds, false));
    const usersById = useMemo(() => {
        const profilesById = new Map<string, IAvatarProfileUser>();

        for (const profile of data?.profiles ?? []) {
            const user: IAvatarProfileUser = {
                fullname: profile.fullname,
                username: profile.username,
                email: profile.email,
                avatar: profile.avatar,
                bio: profile.profile?.public?.bio,
                institution: profile.profile?.public?.institution,
            };
            if (profile.sub != null) profilesById.set(String(profile.sub), user);
        }

        return profilesById;
    }, [data?.profiles]);

    if (orderedUserIds.length === 0) return null;

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
            {orderedUserIds.map((userId) => (
                <AvatarProfile
                    key={userId}
                    user={usersById.get(userId)}
                    displayName={displayName}
                    variant={variant}
                    isLoading={isLoading}
                    isError={isError}
                    onDelete={onDeleteUser ? () => onDeleteUser(userId) : undefined}
                />
            ))}
        </Box>
    );
}

export default AvatarProfileList;
