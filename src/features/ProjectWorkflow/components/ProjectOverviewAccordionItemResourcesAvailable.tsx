import { Box, Card, CardBody, CardHeader, Heading, Link, Text, Tooltip } from '@chakra-ui/react';
import { AlertTriangle, CheckIcon } from 'lucide-react';
import ExpandableTextChakra from '@/components/ExpandableTextChakra';
import useGetResourcesByGroupId from '@hooks/useGetResourcesByGroupId';
import ProjectOverviewAccordionItemResourcesAvailableSkeleton from '@/features/ProjectWorkflow/components/ProjectOverviewAccordionItemResourcesAvailableSkeleton';

function ProjectOverviewAccordionItemResourcesAvailable({ projectGroupId }: { projectGroupId: string | undefined }) {
    const { data, isLoading, isError } = useGetResourcesByGroupId(projectGroupId?.toString());

    if (isError) {
        return <Text color="warning">Could not fetch resource information</Text>;
    }

    if (isLoading) {
        return <ProjectOverviewAccordionItemResourcesAvailableSkeleton />;
    }

    if ((data?.resources?.length || 0) === 0) {
        return (
            <Text color="warning" fontSize="sm">
                No private resources have been assigned
            </Text>
        );
    }

    return (
        <Box display="flex" flexWrap="wrap">
            {(data?.resources || []).map(({ _id, name, config, status }) => {
                const isOk = status === 'ok';

                return (
                    <Tooltip
                        placement="left"
                        label={isOk ? 'This resource is online' : 'This resource is offline'}
                        key={_id}
                    >
                        <Card
                            bgColor={isOk ? 'green.400' : 'error'}
                            mr="8px"
                            mt="8px"
                            mb="8px"
                            width={{
                                base: '100%',
                                lg: '200px',
                            }}
                        >
                            <CardHeader p="3" pb="1">
                                <Box display="flex" justifyContent="space-between">
                                    <Heading as={Link} color="white" size="xs">
                                        {name}
                                    </Heading>
                                    <Box>
                                        {isOk ? (
                                            <CheckIcon color="lightgreen" fontSize="30" />
                                        ) : (
                                            <AlertTriangle color="white" fontSize="30" />
                                        )}
                                    </Box>
                                </Box>
                            </CardHeader>
                            <CardBody p="3" pt="1">
                                <Box>
                                    <ExpandableTextChakra
                                        showMoreColor="primary.800"
                                        textProps={{ color: 'primaryContrast', fontSize: 'sm' }}
                                        text={config?.desc}
                                        noOfLines={1}
                                    />
                                </Box>
                            </CardBody>
                        </Card>
                    </Tooltip>
                );
            })}
        </Box>
    );
}

export default ProjectOverviewAccordionItemResourcesAvailable;
