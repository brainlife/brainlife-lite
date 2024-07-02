import { Box, Skeleton, SkeletonCircle, Text } from '@chakra-ui/react';
import { LucideAlertCircle } from 'lucide-react';
import useGetUserById from '../hooks/useGetUserById';
import AvatarProfile from './AvatarProfile';
import styles from '../components/AvatarProfile.module.css';

function AvatarProfileProjectUser({
    userId,
    showUsername = true,
    enableCopyEmail = true,
}: {
    userId: string;
    showUsername?: boolean;
    enableCopyEmail?: boolean;
}) {
    const { data, isLoading, isError } = useGetUserById(userId);
    if (isLoading) {
        return (
            <Box className={styles['profile-container']}>
                <Box className={styles['inner-profile-container']}>
                    <SkeletonCircle className={styles.avatar} />
                    <Skeleton className={styles['profile-text']} height="8px" width="60%" />
                </Box>
            </Box>
        );
    }

    if (isError || !data) {
        return (
            <Box className={styles['profile-container']}>
                <Box className={styles['inner-profile-container']}>
                    <LucideAlertCircle className={styles.avatar} color="salmon" />
                    <Text color="error" className={styles['profile-text']}>
                        Not found
                    </Text>
                </Box>
            </Box>
        );
    }

    return <AvatarProfile {...(data || {})} showUsername={showUsername} enableCopyEmail={enableCopyEmail} />;
}

export default AvatarProfileProjectUser;
