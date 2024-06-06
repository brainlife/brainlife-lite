import { Avatar, Box, Text, Tooltip } from '@chakra-ui/react';
import { IBrainlifeLiteProfile } from '../hooks/useGetUserById';
import styles from './AvatarProfile.module.css';

function AvatarProfile({ avatar = undefined, fullname = '' }: IBrainlifeLiteProfile) {
    return (
        <Box className={styles['profile-container']}>
            <Box className={styles['inner-profile-container']}>
                <Tooltip label={fullname}>
                    <Avatar src={avatar} className={styles.avatar} />
                </Tooltip>
                <Text className={styles['profile-text']}>{fullname}</Text>
            </Box>
        </Box>
    );
}

export default AvatarProfile;
