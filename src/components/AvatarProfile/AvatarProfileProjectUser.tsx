import { userQueries } from '@/hooks/userQueries';
import { Avatar, Box, IconButton, Skeleton, Tooltip, Typography } from '@mui/material';
import { LucideAlertCircle } from 'lucide-react';
import { useSnackbar } from 'notistack';
import styles from './AvatarProfile.module.css';
import UserProfile from './UserProfile';
import { useQuery } from '@tanstack/react-query';

function AvatarProfileProjectUser({
    showUsername,
    userId,
}: {
    showUsername: boolean;
    containerRef?: React.RefObject<HTMLElement>;
    userId: string;
}) {
    const { data, isLoading, isError } = useQuery(userQueries.detail(userId));
    const { enqueueSnackbar } = useSnackbar();

    const handleClick = () => {
        if (!data?.email) return;
        let contact = '';
        if (data.fullname) {
            contact = `${data.fullname} <${data.email}>`;
        } else {
            contact = data.email;
        }
        navigator.clipboard.writeText(contact);
        enqueueSnackbar({
            variant: 'success',
            message: 'E-mail copied',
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
                        <UserProfile
                            containerBoxProps={{
                                width: '260px',
                                height: '140px',
                                overflow: 'auto',
                            }}
                            bio={bio}
                            institution={institution}
                            fullname={data.fullname}
                            username={data.username}
                            avatar={data.avatar}
                        />
                    }
                >
                    <IconButton onClick={handleClick}>
                        <Avatar src={data.avatar} sx={{ width: '30px', height: '30px' }} />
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
                        {data.username}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default AvatarProfileProjectUser;
