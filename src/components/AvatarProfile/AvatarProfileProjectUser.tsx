import { userQueries } from '@/hooks/userQueries';
import { useQuery } from '@tanstack/react-query';
import AvatarProfile from './AvatarProfile';

function AvatarProfileProjectUser({
    showUsername = true,
    userId,
    variant = 'default',
}: {
    showUsername?: boolean;
    userId: string;
    variant?: 'default' | 'dense';
}) {
    const { data, isLoading, isError } = useQuery(userQueries.detail(userId));

    return (
        <AvatarProfile
            isLoading={isLoading}
            isError={isError}
            user={
                data
                    ? {
                          fullname: data.fullname,
                          username: data.username,
                          email: data.email,
                          avatar: data.avatar,
                          bio: data.profile?.public?.bio,
                          institution: data.profile?.public?.institution,
                      }
                    : undefined
            }
            showUsername={showUsername}
            variant={variant}
        />
    );
}

export default AvatarProfileProjectUser;
