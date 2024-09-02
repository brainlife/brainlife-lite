import { Avatar, Box, Heading, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Citation from '@components/Citation';
import useGetProjectById from '@hooks/useGetProjectById';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import { IApp } from '@/models/App.model';

function ProjectOverviewAccordionItemCitationsApps() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    const appsUsedToGenerateData = useMemo(() => {
        return data?.stats?.apps || [];
    }, [data]);

    if (appsUsedToGenerateData.length === 0) {
        return (
            <Text color="warning" fontSize="sm">
                No apps have been used yet
            </Text>
        );
    }

    return (
        <Box>
            <Box display="flex" p="3" bgColor="primary.50">
                <Heading size="xs" color="muted">
                    App citations
                </Heading>
            </Box>
            <Box maxH="300px" overflowY="auto">
                {appsUsedToGenerateData.map(({ app }) => {
                    const typedApp = app as IApp;
                    return (
                        <Box
                            key={typedApp._id}
                            display="flex"
                            my={3}
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <Avatar mr="4" size="sm" src={typedApp.avatar} />
                            <Box flexGrow={1}>
                                <Heading size="sm" color="secondary">
                                    {typedApp?.name || ''}
                                </Heading>
                                <Citation doi={typedApp?.doi} />
                            </Box>
                            {/* this width is needed to stop overflow */}
                            <Box mx="4">
                                <CopyButtonCitation doi={typedApp?.doi} />
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}

export default ProjectOverviewAccordionItemCitationsApps;
