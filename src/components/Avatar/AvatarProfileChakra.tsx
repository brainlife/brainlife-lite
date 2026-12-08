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
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import styles from './AvatarProfile.module.css';
import CopyButton from '@components/CopyButton/CopyButton';

function AvatarProfileChakra({
    avatar = undefined,
    fullname = '',
    username = '',
    email = '',
    profile,
    containerRef = undefined,
    showUsername,
}: IBrainlifeLiteProfile & { showUsername: boolean; containerRef?: React.RefObject<HTMLElement> }) {
    const toast = useToast();

    const handleClick = () => {
        if (!email) return;
        if (!navigator.clipboard) {
            toast({
                title: 'Unable to copy e-mail to clipboard',
                isClosable: true,
                position: 'top-right',
                status: 'error',
            });
            return;
        }
        navigator.clipboard
            .writeText(email)
            .then(() => {
                toast({
                    title: 'Copied',
                    isClosable: true,
                    position: 'top-right',
                    status: 'success',
                });
            })
            .catch(() => {
                toast({
                    title: 'Unable to copy e-mail to clipboard',
                    isClosable: true,
                    position: 'top-right',
                    status: 'error',
                });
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
                    <Portal containerRef={containerRef}>
                        <PopoverContent zIndex={9999999}>
                            <PopoverArrow />
                            <Box>
                                <Box
                                    padding="4"
                                    className={styles['profile-card']}
                                    whiteSpace="break-spaces"
                                    wordBreak="break-word"
                                >
                                    <Box display="flex" alignItems="center">
                                        <Avatar mr="4" src={avatar} className={styles['avatar']} />
                                        <Box width="100%">
                                            <Heading color="black" size="xs">
                                                {fullname}
                                            </Heading>
                                            {username && (
                                                <Text fontSize="xs" color="muted" my="2px">
                                                    {username}
                                                </Text>
                                            )}
                                            {institution && (
                                                <Text color="muted" fontSize="xs" wordBreak="break-word">
                                                    <Icon color="muted" fontSize="sm" mr="1" mb="2px">
                                                        <School />
                                                    </Icon>
                                                    {institution}
                                                </Text>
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
                                    <CopyButton size="small" textToCopy={email} />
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

export default AvatarProfileChakra;
