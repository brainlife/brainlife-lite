import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import useGetUserById from '@/hooks/useGetUserById';
import { Avatar, Box, Heading, Icon, Spinner, Text } from '@chakra-ui/react';
import { School, UserX } from 'lucide-react';

function DatasetProvenanceGraphDetailBoxUser({ node }: { node: IProvTaskNode }) {
    const { data: user, isLoading } = useGetUserById(node.userId);

    if (isLoading) {
        return (
            <Box
                className="detail-box"
                borderColor="blue.500"
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <Spinner color="blue.500" width="50px" height="50px" />
            </Box>
        );
    }

    if (!user) {
        return (
            <Box className="detail-box" borderColor="error" display="flex" justifyContent="center" alignItems="center">
                <Text color="error" display="flex">
                    <UserX style={{ marginRight: '8px' }} />
                    Could not find user!
                </Text>
            </Box>
        );
    }

    return (
        <Box className="detail-box" borderColor="blue.500">
            <Heading mb="4px" size="sm" color="blue.500">
                User
            </Heading>
            <Box>
                <Box whiteSpace="break-spaces" wordBreak="break-word">
                    <Box display="flex" alignItems="center">
                        <Avatar mr="4" src={user.avatar} />
                        <Box width="100%">
                            <Heading color="black" size="xs">
                                {user.fullname}
                            </Heading>
                            {user.username && (
                                <Text fontSize="xs" color="muted" my="2px">
                                    {user.username}
                                </Text>
                            )}
                            {user.profile?.public?.institution && (
                                <Text color="muted" fontSize="xs" wordBreak="break-word">
                                    <Icon color="muted" fontSize="sm" mr="1" mb="2px">
                                        <School />
                                    </Icon>
                                    {user.profile.public?.institution}
                                </Text>
                            )}
                        </Box>
                    </Box>
                    {user.profile?.public?.bio && (
                        <Box mt="2" wordBreak="break-word">
                            <Text fontSize="sm" color="black">
                                {user.profile.public.bio}
                            </Text>
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default DatasetProvenanceGraphDetailBoxUser;
