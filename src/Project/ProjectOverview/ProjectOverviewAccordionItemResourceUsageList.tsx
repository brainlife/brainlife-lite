import { Box, Card, CardBody, CardHeader, Heading, Link, Tooltip } from '@chakra-ui/react';
import { CheckIcon } from 'lucide-react';
import { IResource } from '../../hooks/useGetResources';
import ExpandableText from '../../components/ExpandableText';

function ProjectOverviewAccordionItemResourceUsageList({ resources }: { resources: IResource[] }) {
    return (
        <Box display="flex" flexWrap="wrap">
            {resources.map((resource) => (
                <Card
                    bgColor="primary.400"
                    key={resource._id}
                    m="1%"
                    width={{
                        base: '100%',
                        lg: '31%',
                    }}
                >
                    <CardHeader p="3" pb="1">
                        <Box display="flex" justifyContent="space-between">
                            <Heading as={Link} color="white" size="sm">
                                {resource.name}
                            </Heading>
                            <Box>
                                <Tooltip label="This resource is online">
                                    <CheckIcon color="lightgreen" fontSize="30" />
                                </Tooltip>
                            </Box>
                        </Box>
                    </CardHeader>
                    <CardBody p="3" pt="1">
                        <Box>
                            <ExpandableText
                                textProps={{ color: 'primaryContrast' }}
                                text={resource.config.desc}
                                noOfLines={3}
                            />
                        </Box>
                    </CardBody>
                </Card>
            ))}
        </Box>
    );
}

export default ProjectOverviewAccordionItemResourceUsageList;
