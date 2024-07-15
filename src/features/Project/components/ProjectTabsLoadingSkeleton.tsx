import { Box, Heading, Skeleton, SkeletonCircle, SkeletonText, Tab, TabList, Tabs, Text } from '@chakra-ui/react';
import { PROJECT_TABS } from '@features/Project/Project.types';

function ProjectTabsLoadingSkeleton() {
    return (
        <Box my="4">
            <Tabs padding="1px 0" overflowX="auto" isFitted variant="enclosed" colorScheme="primary">
                <TabList>
                    {PROJECT_TABS.map((tab) => (
                        <Tab key={tab.name}>
                            <Box display="flex" flexDirection="column" alignItems="start">
                                <Heading display="flex" alignItems="center" size="sm">
                                    {tab.icon} {tab.name}
                                </Heading>
                                <Text color="muted" fontSize="12px">
                                    {tab.description}
                                </Text>
                            </Box>
                        </Tab>
                    ))}
                </TabList>
            </Tabs>
            <Box display="flex" flexDirection="column" mt="8">
                <Box display="flex">
                    <Box>
                        <SkeletonCircle width="60px" height="60px" />
                    </Box>
                    <Box mx="4" w="100%">
                        <Skeleton height="30px" />
                        <SkeletonText mt="4" />
                    </Box>
                </Box>
                <Box display="flex" w="100%" mt="6" justifyContent="space-between">
                    <Skeleton h="120px" w="30%" />
                    <Skeleton h="120px" w="30%" />
                    <Skeleton h="120px" w="30%" />
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectTabsLoadingSkeleton;
