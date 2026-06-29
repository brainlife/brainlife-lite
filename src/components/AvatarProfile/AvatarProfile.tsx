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
    showUsername = true,
    variant = 'default',
    isLoading = false,
    isError = false,
}: {
    user?: IAvatarProfileUser;
    showUsername?: boolean;
    variant?: 'default' | 'dense';
    isLoading?: boolean;
    isError?: boolean;
}) {
    const { enqueueSnackbar } = useSnackbar();

    if (isLoading) {
        if (variant === 'dense') {
            return (
                <Skeleton variant="rounded" width={showUsername ? 88 : 28} height={24} sx={{ borderRadius: '16px' }} />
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
        const displayName = user.username || user.fullname;

        return (
            <Tooltip arrow placement="bottom" slotProps={tooltipSlotProps} title={tooltipTitle}>
                <Chip
                    size="small"
                    variant="outlined"
                    avatar={<Avatar src={user.avatar} alt="" sx={{ width: 14, height: 14 }} />}
                    label={showUsername ? displayName : undefined}
                    onClick={handleClick}
                    clickable={!!user.email}
                    sx={{
                        height: 20,
                        '& .MuiChip-avatar': { width: 14, height: 14, ml: 0.5, mr: '0px' },
                        '& .MuiChip-label': { fontSize: '11px', px: 0.75 },
                    }}
                />
            </Tooltip>
        );
    }

    return (
        <Box className={styles['profile-container']}>
            <Box className={styles['inner-profile-container']}>
                <Tooltip arrow placement="bottom" slotProps={tooltipSlotProps} title={tooltipTitle}>
                    <IconButton onClick={handleClick}>
                        <Avatar src={user.avatar} sx={{ width: '30px', height: '30px' }} />
                    </IconButton>
                </Tooltip>

                {showUsername && (
                    <Typography
                        variant="caption"
                        sx={{
                            fontSize: '10px',
                            lineHeight: 'normal',
                            maxWidth: '50px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {user.username || user.fullname}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default AvatarProfile;
