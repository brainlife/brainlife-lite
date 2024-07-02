import { Avatar, Box, IconButton, Text, Tooltip, useToast } from '@chakra-ui/react';
import { IBrainlifeLiteProfile } from '../hooks/useGetUserById';
import styles from './AvatarProfile.module.css';

function AvatarProfile({
    avatar = undefined,
    fullname = '',
    username = '',
    email = '',
    showUsername,
    enableCopyEmail,
}: IBrainlifeLiteProfile & { showUsername: boolean; enableCopyEmail: boolean }) {
    const toast = useToast();

    const handleClick = () => {
        if (!enableCopyEmail) return;
        navigator.clipboard.writeText(email);
        toast({
            title: 'Copied',
            isClosable: true,
            position: 'top-right',
            status: 'success',
        });
    };

    return (
        <Box className={styles['profile-container']}>
            <Box className={styles['inner-profile-container']}>
                <Tooltip label={enableCopyEmail ? `${fullname} (click to copy email)` : fullname}>
                    <IconButton
                        onClick={handleClick}
                        bgColor="transparent"
                        aria-label="avatar"
                        isRound={true}
                        icon={<Avatar src={avatar} className={styles.avatar} />}
                    />
                </Tooltip>
                {showUsername && <Text className={styles['profile-text']}>{username}</Text>}
            </Box>
        </Box>
    );
}

export default AvatarProfile;
