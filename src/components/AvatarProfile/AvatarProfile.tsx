import { Avatar, Box, Chip, IconButton, Skeleton, Tooltip, Typography } from '@mui/material';
import { LucideAlertCircle } from 'lucide-react';
import { useSnackbar } from 'notistack';
import styles from './AvatarProfile.module.css';
import UserProfile from './UserProfile';

export interface IAvatarProfileUser {
    fullname?: string;
    username?: string;
    email?: string;
    avatar?: string;
    bio?: string;
    institution?: string;
}

export type AvatarProfileDisplayName = 'default' | 'username' | 'fullname';

function resolveAvatarProfileDisplayName(
    user: IAvatarProfileUser,
    displayName: AvatarProfileDisplayName | undefined
): string | undefined {
    if (displayName === undefined) return undefined;
    if (displayName === 'fullname') return user.fullname || user.username;
    return user.username || user.fullname;
}

const tooltipSlotProps = {
    arrow: {
        sx: {
            color: 'white',
        },
    },
    tooltip: {
        sx: {
            backgroundColor: 'white',
            border: '1px solid #e0e0e0',
        },
    },
};

function AvatarProfile({
    user,
    displayName,
    variant = 'default',
    isLoading = false,
    isError = false,
}: {
    user?: IAvatarProfileUser;
    displayName?: AvatarProfileDisplayName;
    variant?: 'default' | 'dense';
    isLoading?: boolean;
    isError?: boolean;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const showName = displayName !== undefined;

    if (isLoading) {
        if (variant === 'dense') {
            return (
                <Skeleton variant="rounded" width={showName ? 88 : 28} height={24} sx={{ borderRadius: '16px' }} />
            );
        }

        return (
            <Box className={styles['profile-container']}>
                <Box className={styles['inner-profile-container']}>
                    <Skeleton variant="circular" width={30} height={30} />
                    <Skeleton variant="text" width={40} />
                </Box>
            </Box>
        );
    }

    if (isError || !user) {
        if (variant === 'dense') {
            return <Chip size="small" color="error" variant="outlined" label="No user" sx={{ height: 24 }} />;
        }

        return (
            <Box className={styles['profile-container']}>
                <Box className={styles['inner-profile-container']}>
                    <LucideAlertCircle className={styles.avatar} color="salmon" />
                    <Typography color="error" className={styles['profile-text']}>
                        No user
                    </Typography>
                </Box>
            </Box>
        );
    }

    const handleClick = () => {
        if (!user.email) return;
        const contact = user.fullname ? `${user.fullname} <${user.email}>` : user.email;
        navigator.clipboard.writeText(contact);
        enqueueSnackbar({
            variant: 'success',
            message: 'E-mail copied',
        });
    };

    const tooltipTitle = (
        <UserProfile
            containerBoxProps={{
                width: '260px',
                height: '140px',
                overflow: 'auto',
            }}
            bio={user.bio}
            institution={user.institution}
            fullname={user.fullname}
            username={user.username}
            avatar={user.avatar}
        />
    );

    if (variant === 'dense') {
        const resolvedDisplayName = resolveAvatarProfileDisplayName(user, displayName);

        return (
            <Tooltip arrow placement="bottom" slotProps={tooltipSlotProps} title={tooltipTitle}>
                <Chip
                    size="small"
                    variant="outlined"
                    avatar={<Avatar src={user.avatar} alt="" sx={{ width: 14, height: 14 }} />}
                    label={resolvedDisplayName}
                    onClick={handleClick}
                    clickable={!!user.email}
                    sx={{
                        height: 20,
                        maxWidth: '100%',
                        minWidth: 0,
                        overflow: 'hidden',
                        '& .MuiChip-avatar': { width: 14, height: 14, ml: 0.5, mr: '0px' },
                        '& .MuiChip-label': {
                            fontSize: '11px',
                            px: 0.75,
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        },
                    }}
                />
            </Tooltip>
        );
    }

    const resolvedDisplayName = resolveAvatarProfileDisplayName(user, displayName);

    return (
        <Box className={styles['profile-container']}>
            <Box className={styles['inner-profile-container']}>
                <Tooltip arrow placement="bottom" slotProps={tooltipSlotProps} title={tooltipTitle}>
                    <IconButton onClick={handleClick}>
                        <Avatar src={user.avatar} sx={{ width: '30px', height: '30px' }} />
                    </IconButton>
                </Tooltip>

                {resolvedDisplayName && (
                    <Typography
                        variant="caption"
                        sx={{
                            width: '100%',
                            fontSize: '10px',
                            lineHeight: 'normal',
                            maxWidth: '72px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                        }}
                    >
                        {resolvedDisplayName}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default AvatarProfile;
