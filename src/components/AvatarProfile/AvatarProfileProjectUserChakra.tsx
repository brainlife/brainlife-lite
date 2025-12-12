import { Box, Skeleton, SkeletonCircle, Text } from '@chakra-ui/react';
import { LucideAlertCircle } from 'lucide-react';
import { userQueries } from '@/hooks/userQueries';
import AvatarProfileChakra from './AvatarProfileChakra';
import styles from '@components/AvatarProfile/AvatarProfile.module.css';
import { useQuery } from '@tanstack/react-query';

function AvatarProfileProjectUserChakra({
    userId,
    showUsername = true,
    containerRef = undefined,
}: {
    userId: string;
    showUsername?: boolean;
    containerRef?: React.RefObject<HTMLElement>;
}) {
    const { data, isLoading, isError } = useQuery(userQueries.detail(userId));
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

    return <AvatarProfileChakra {...(data || {})} showUsername={showUsername} containerRef={containerRef} />;
}

export default AvatarProfileProjectUserChakra;
