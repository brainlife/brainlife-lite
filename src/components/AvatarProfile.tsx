import {
    Avatar,
    Box,
    Heading,
    Icon,
    IconButton,
    Popover,
    PopoverArrow,
    PopoverContent,
    PopoverFooter,
    PopoverTrigger,
    Portal,
    Text,
    useToast,
} from '@chakra-ui/react';
import { School } from 'lucide-react';
import { IBrainlifeLiteProfile } from '../hooks/useGetUserById';
import styles from './AvatarProfile.module.css';
import CopyButton from './CopyButton';

function AvatarProfile({
    avatar = undefined,
    fullname = '',
    username = '',
    email = '',
    profile,
    showUsername,
}: IBrainlifeLiteProfile & { showUsername: boolean }) {
    const toast = useToast();

    const handleClick = () => {
        if (!email) return;
        navigator.clipboard.writeText(email);
        toast({
            title: 'Copied',
            isClosable: true,
            position: 'top-right',
            status: 'success',
        });
    };

    const institution = profile?.public?.institution;
    const bio = profile?.public?.bio;

    return (
        <Box className={styles['profile-container']}>
            <Box className={styles['inner-profile-container']}>
                <Popover trigger="hover">
                    <PopoverTrigger>
                        <IconButton
                            onClick={handleClick}
                            bgColor="transparent"
                            aria-label="avatar"
                            isRound={true}
                            icon={<Avatar src={avatar} className={styles.avatar} />}
                        />
                    </PopoverTrigger>
                    <Portal>
                        <PopoverContent>
                            <PopoverArrow />
                            <Box>
                                <Box
                                    padding="4"
                                    className={styles['profile-card']}
                                    whiteSpace="break-spaces"
                                    wordBreak="break-all"
                                >
                                    <Box display="flex" alignItems="center">
                                        <Avatar mr="4" src={avatar} className={styles['avatar']} />
                                        <Box width="100%">
                                            <Heading color="black" size="xs">
                                                {fullname}
                                            </Heading>
                                            {username && (
                                                <Text fontSize="xs" color="muted" mt="1">
                                                    {username}
                                                </Text>
                                            )}
                                            {institution && (
                                                <>
                                                    <Icon color="muted">
                                                        <School size={20} />
                                                    </Icon>
                                                    <Text color="muted" fontSize="xs" display="inline">
                                                        {institution}
                                                    </Text>
                                                </>
                                            )}
                                        </Box>
                                    </Box>
                                    {bio && (
                                        <Box mt="2" maxH="200px" overflowY="auto" px="2" wordBreak={'break-word'}>
                                            <Text fontSize="xs" color="black">
                                                {bio}
                                            </Text>
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                            <PopoverFooter>
                                <Box display="flex" justifyContent="space-between" alignItems="center">
                                    <Text fontSize="xs" color="muted">
                                        {email}
                                    </Text>
                                    <CopyButton size="xs" textToCopy={email} />
                                </Box>
                            </PopoverFooter>
                        </PopoverContent>
                    </Portal>
                </Popover>
                {showUsername && <Text className={styles['profile-text']}>{username}</Text>}
            </Box>
        </Box>
    );
}

export default AvatarProfile;
