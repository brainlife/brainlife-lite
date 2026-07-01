import { userQueries } from '@/hooks/userQueries';
import { useQuery } from '@tanstack/react-query';
import AvatarProfile, { AvatarProfileDisplayName } from './AvatarProfile';

function AvatarProfileProjectUser(props: {
    displayName?: AvatarProfileDisplayName;
    userId: string;
    variant?: 'default' | 'dense';
}) {
    const { userId, variant = 'default' } = props;
    const displayName = 'displayName' in props ? props.displayName : 'default';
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
            displayName={displayName}
            variant={variant}
        />
    );
}

export default AvatarProfileProjectUser;
