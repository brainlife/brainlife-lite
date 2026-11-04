import { userQueries } from '@/hooks/userQueries';
import { useQuery } from '@tanstack/react-query';
import { MouseEvent, useMemo } from 'react';
import AvatarProfile, { AvatarProfileDisplayName } from './AvatarProfile';

type AvatarProfileProjectUserId = {
    _id?: string;
    id?: string | number;
    sub?: string | number;
    fullname?: string;
    name?: string;
    username?: string;
    email?: string;
    avatar?: string;
    institution?: string;
};

function AvatarProfileProjectUser(props: {
    displayName?: AvatarProfileDisplayName;
    userId: string | AvatarProfileProjectUserId;
    variant?: 'default' | 'dense';
    onDelete?: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
    const { userId: rawUserId, variant = 'default' } = props;
    const displayName = 'displayName' in props ? props.displayName : 'default';

    const { actualUserId, inlineUser } = useMemo(() => {
        if (!rawUserId) return { actualUserId: '', inlineUser: undefined };

        if (typeof rawUserId === 'object') {
            const uid = rawUserId._id || rawUserId.sub || rawUserId.id || '';
            const inline = {
                fullname: rawUserId.fullname || rawUserId.name,
                username: rawUserId.username,
                email: rawUserId.email,
                avatar: rawUserId.avatar,
                institution: rawUserId.institution,
            };
            return { actualUserId: String(uid), inlineUser: inline.username || inline.fullname ? inline : undefined };
        }

        return { actualUserId: String(rawUserId), inlineUser: undefined };
    }, [rawUserId]);

    const { data, isLoading, isError } = useQuery(userQueries.detail(actualUserId));

    const finalUser = useMemo(() => {
        if (data) {
            return {
                fullname: data.fullname,
                username: data.username,
                email: data.email,
                avatar: data.avatar,
                bio: data.profile?.public?.bio,
                institution: data.profile?.public?.institution,
            };
        }
        return inlineUser;
    }, [data, inlineUser]);

    return (
        <AvatarProfile
            isLoading={isLoading && !inlineUser}
            isError={isError && !inlineUser}
            user={finalUser}
            displayName={displayName}
            variant={variant}
            onDelete={props.onDelete}
        />
    );
}

export default AvatarProfileProjectUser;
