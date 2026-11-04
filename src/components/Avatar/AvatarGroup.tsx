import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import { Avatar, AvatarGroup as MuiAvatarGroup, AvatarProps, Tooltip } from '@mui/material';
import { forwardRef } from 'react';

const DEFAULT_MAX_VISIBLE = 5;

type AvatarGroupPerson = {
    id: string;
    user?: IAvatarProfileUser;
    isLoading?: boolean;
    isError?: boolean;
};

function getAvatarGroupLabel(user: IAvatarProfileUser | undefined): string {
    return user?.fullname || user?.username || user?.email || '';
}

const SurplusAvatar = forwardRef<HTMLDivElement, AvatarProps>(function SurplusAvatar({ title, ...avatarProps }, ref) {
    const names = typeof title === 'string' ? title : '';

    return (
        <Tooltip title={names} arrow placement="top" disableHoverListener={!names}>
            <Avatar ref={ref} {...avatarProps} />
        </Tooltip>
    );
});

function AvatarGroupAvatar({
    person,
    isLoading,
    isError,
}: {
    person: AvatarGroupPerson;
    isLoading: boolean;
    isError: boolean;
}) {
    const name = getAvatarGroupLabel(person.user);
    const isUnresolved = !isLoading && !person.user;
    const avatar = (
        <Avatar
            src={person.user?.avatar}
            alt={name}
            sx={[
                {
                    width: 24,
                    height: 24,
                    fontSize: '0.7rem',
                    bgcolor: isLoading && !person.user ? 'action.hover' : 'secondary.main',
                    color: 'primary.main',
                },
                (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
            ]}
        >
            {isLoading && !person.user ? null : (name || '?').charAt(0).toUpperCase()}
        </Avatar>
    );

    const tooltip = isError || isUnresolved ? 'No user' : name;
    if (!tooltip) return avatar;

    return (
        <Tooltip title={tooltip} arrow placement="top">
            {avatar}
        </Tooltip>
    );
}

function AvatarGroup({
    users,
    max = DEFAULT_MAX_VISIBLE,
    isLoading = false,
    isError = false,
    align = 'start',
}: {
    users: AvatarGroupPerson[];
    max?: number;
    isLoading?: boolean;
    isError?: boolean;
    align?: 'start' | 'end';
}) {
    if (users.length === 0) return null;

    const overflowLabel =
        users.length > max
            ? users
                  .slice(max - 1)
                  .map((person) => getAvatarGroupLabel(person.user) || 'Unknown user')
                  .join(', ')
            : '';

    return (
        <MuiAvatarGroup
            max={max}
            slots={overflowLabel ? { surplus: SurplusAvatar } : undefined}
            slotProps={overflowLabel ? { surplus: { title: overflowLabel } } : undefined}
            sx={{
                flexShrink: 0,
                width: align === 'end' ? '100%' : 'fit-content',
                justifyContent: 'flex-end',
                '& .MuiAvatar-root': {
                    width: 24,
                    height: 24,
                    fontSize: '0.7rem',
                    borderWidth: 1,
                },
            }}
        >
            {users.map((person) => (
                <AvatarGroupAvatar
                    key={person.id}
                    person={person}
                    isLoading={person.isLoading ?? isLoading}
                    isError={person.isError ?? isError}
                />
            ))}
        </MuiAvatarGroup>
    );
}

export default AvatarGroup;
