import { Box, Heading, Skeleton, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetProjectById from '@hooks/useGetProjectById';
import AvatarProfileProjectUser from '@components/AvatarProfile/AvatarProfileProjectUser';

export enum EProjectTab {
    APP_RESOURCE_USAGE = 'APP_RESOURCE_USAGE',
    READ_ME = 'READ_ME',
    RELATED_ARTICLES = 'RELATED_ARTICLES',
    COMMENTS = 'COMMENTS',
}

function ProjectOverviewSidePanel({
    currTabIndex,
    onScrollTo,
}: {
    currTabIndex: number;
    onScrollTo: (tab: EProjectTab) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetProjectById(projectId);

    if (isLoading) {
        return (
            <Box w="238px" minW="240px" ml={4}>
                <Skeleton h="40px" mb="2" />
                <Skeleton h="40px" mb="2" />
                <Skeleton h="40px" mb="2" />
            </Box>
        );
    }

    if (isError) {
        return <Text color="error">There was an error</Text>;
    }

    return (
        <Box w="238px" minW="240px" ml={4}>
            <Box position="sticky" top={4}>
                <Tabs index={currTabIndex} orientation="vertical" variant="line">
                    <TabList>
                        <Tab
                            onClick={() => onScrollTo(EProjectTab.READ_ME)}
                            display="flex"
                            justifyContent="flex-start"
                            py={4}
                        >
                            <Heading size="sm" textAlign="start">
                                ReadMe
                            </Heading>
                        </Tab>
                        <Tab
                            onClick={() => onScrollTo(EProjectTab.APP_RESOURCE_USAGE)}
                            display="flex"
                            justifyContent="flex-start"
                            py={4}
                        >
                            <Heading size="sm" textAlign="start">
                                App Resource Usage
                            </Heading>
                        </Tab>
                        <Tab
                            onClick={() => onScrollTo(EProjectTab.RELATED_ARTICLES)}
                            display="flex"
                            justifyContent="flex-start"
                            py={4}
                        >
                            <Heading size="sm" textAlign="start">
                                Related Articles
                            </Heading>
                        </Tab>
                    </TabList>
                </Tabs>
                <Box my={5}>
                    <Box>
                        <Heading size="xs" mb={2}>
                            Admins
                        </Heading>
                        <Box>
                            {(data?.admins || []).length === 0 && (
                                <Text fontSize="sm" color="warning">
                                    No admins
                                </Text>
                            )}
                            {(data?.admins || []).map((adminId) => (
                                <AvatarProfileProjectUser key={adminId} userId={adminId} />
                            ))}
                        </Box>
                    </Box>
                    <Box>
                        <Heading size="xs" my={2}>
                            Members
                        </Heading>
                        <Box>
                            {(data?.members || []).length === 0 && (
                                <Text fontSize="sm" color="warning">
                                    No members
                                </Text>
                            )}
                            {(data?.members || []).map((memberId) => (
                                <AvatarProfileProjectUser key={memberId} userId={memberId} />
                            ))}
                        </Box>
                    </Box>
                    <Box>
                        <Heading size="xs" my={2}>
                            Guests
                        </Heading>
                        <Box>
                            {(data?.guests || []).length === 0 && (
                                <Text fontSize="sm" color="warning">
                                    No guests
                                </Text>
                            )}
                            {(data?.guests || []).map((guestId) => (
                                <AvatarProfileProjectUser key={guestId} userId={guestId} />
                            ))}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectOverviewSidePanel;
