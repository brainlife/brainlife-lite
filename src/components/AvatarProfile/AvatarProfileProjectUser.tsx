import useGetUserById from '@/hooks/useGetUserById';
import { Avatar, Box, IconButton, Skeleton, Tooltip, Typography } from '@mui/material';
import { LucideAlertCircle, School } from 'lucide-react';
import { useSnackbar } from 'notistack';
import styles from './AvatarProfile.module.css';

function AvatarProfileProjectUser({
    showUsername,
    userId,
}: {
    showUsername: boolean;
    containerRef?: React.RefObject<HTMLElement>;
    userId: string;
}) {
    const { data, isLoading, isError } = useGetUserById(userId);
    const { enqueueSnackbar } = useSnackbar();

    const handleClick = () => {
        if (!data?.email) return;
        navigator.clipboard.writeText(data.email);
        enqueueSnackbar({
            variant: 'success',
            message: 'Copied',
        });
    };

    if (isLoading) {
        return (
            <Box className={styles['profile-container']}>
                <Box className={styles['inner-profile-container']}>
                    <Skeleton variant="circular" width={30} height={30} />
                    <Skeleton variant="text" width={40} />
                </Box>
            </Box>
        );
    }

    if (isError || !data) {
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

    const institution = data.profile?.public?.institution;
    const bio = data.profile?.public?.bio;

    return (
        <Box className={styles['profile-container']}>
            <Box className={styles['inner-profile-container']}>
                <Tooltip
                    arrow
                    placement="bottom"
                    slotProps={{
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
                    }}
                    title={
                        <Box style={{ width: '260px', height: '140px', overflow: 'auto' }} p={2}>
                            <Box color="primary" display="flex" mb={1}>
                                <Avatar src={data.avatar} sx={{ width: '50px', height: '50px' }} />
                                <Box color="primary.main" marginLeft={2} display="flex" flexDirection="column">
                                    <Typography lineHeight="normal" variant="caption">
                                        {data.fullname}
                                    </Typography>
                                    <Typography
                                        lineHeight="normal"
                                        sx={{ marginTop: '4px', marginBottom: '6px' }}
                                        variant="caption"
                                    >
                                        {data.username}
                                    </Typography>
                                    <Typography
                                        lineHeight="normal"
                                        variant="caption"
                                        display="flex"
                                        alignItems="center"
                                    >
                                        <School size={14} style={{ marginRight: '4px' }} /> {institution}
                                    </Typography>
                                </Box>
                            </Box>
                            <Typography variant="caption" lineHeight="normal" color="primary.main">
                                {bio}
                            </Typography>
                        </Box>
                    }
                >
                    <IconButton onClick={handleClick}>
                        <Avatar src={data.avatar} sx={{ width: '30px', height: '30px' }} />
                    </IconButton>
                </Tooltip>

                {showUsername && (
                    <Typography variant="caption" sx={{ fontSize: '10px', lineHeight: 'normal' }}>
                        {data.username}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default AvatarProfileProjectUser;
