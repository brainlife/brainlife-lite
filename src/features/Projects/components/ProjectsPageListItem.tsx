import { Avatar, Badge, Box, Card, CardBody, Heading, Icon, Text } from '@chakra-ui/react';
import DonutChart, { IDonutChartSegment } from '@components/DonutChart';
import { IProject } from '@models/Project.model';
import { BrainCog, Globe, LockIcon, PersonStanding } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';

function ProjectsPageListItem(project: IProject) {
    const { name, desc, avatar, stats, access, _id } = project;

    const isPrivate = useMemo(() => {
        return access === 'private';
    }, [access]);

    const prettyFileSize = useMemo(() => {
        const prettyByteResult = prettyBytes(stats?.datasets?.size || 0);
        return ` (${prettyByteResult})`;
    }, [stats?.datasets?.size]);

    const runProgress = useMemo(() => {
        const statsAsList: IDonutChartSegment[] = [];
        if (stats?.instances?.requested) {
            statsAsList.push({
                label: 'Jobs Requested',
                value: stats?.instances?.requested || 0,
                color: '#50bfff',
            });
        }
        if (stats?.instances?.running) {
            statsAsList.push({
                label: 'Jobs Running',
                value: stats?.instances?.running || 0,
                color: '#007bff',
            });
        }
        if (stats?.instances?.failed) {
            statsAsList.push({
                label: 'Jobs Failed',
                value: stats?.instances?.failed || 0,
                color: '#dc3545',
            });
        }
        if (stats?.instances?.finished) {
            statsAsList.push({
                label: 'Jobs Finished',
                value: stats?.instances?.finished || 0,
                color: '#28a745',
            });
        }
        if (stats?.instances?.stopped) {
            statsAsList.push({
                label: 'Jobs Stopped',
                value: stats?.instances?.stopped || 0,
                color: '#ffa200',
            });
        }
        return statsAsList;
    }, [stats]);

    return (
        <Card borderRadius={0} mb="1">
            <CardBody p="0">
                <Box
                    as={Link}
                    to={`/projects/${_id}`}
                    display="flex"
                    alignItems="center"
                    py="1"
                    px="6"
                    transition="ease-in-out 0.2s"
                    _hover={{
                        bgColor: 'hover',
                        transition: 'ease-in-out 0.2s',
                    }}
                >
                    <Box mr="2" display="flex" justifyContent="center" alignItems="center" minH="100px" minW="100px">
                        <DonutChart height="100px" width="100px" segments={runProgress} />
                        <Avatar mb="3px" ml="2px" mt="1px" position="absolute" w="36px" h="36px" src={avatar} />
                    </Box>
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Heading color="primary" size="sm" mb="1" display="flex" alignItems="center">
                            {name}
                        </Heading>
                        <Text fontSize="sm" color="muted" noOfLines={2}>
                            {desc}
                        </Text>
                        <Box>
                            {isPrivate ? (
                                <Badge colorScheme="secondary">
                                    <Box display="flex" alignItems="center">
                                        <Icon mr="1">
                                            <LockIcon />
                                        </Icon>
                                        Private
                                    </Box>
                                </Badge>
                            ) : (
                                <Badge colorScheme="blue">
                                    <Box display="flex" alignItems="center">
                                        <Icon mr="1">
                                            <Globe />
                                        </Icon>
                                        Public
                                    </Box>
                                </Badge>
                            )}
                        </Box>
                    </Box>
                    <Box display="flex" flexDirection="column" color="primary" minWidth="220px" width="220px" ml="2">
                        <Text mb="2" display="flex" fontSize="sm">
                            <PersonStanding /> {stats?.datasets?.subject_count || 0} subjects
                        </Text>
                        <Text display="flex" fontSize="sm">
                            <BrainCog style={{ marginRight: '4px' }} /> {stats?.datasets?.count || 0} data objects
                            {prettyFileSize}
                        </Text>
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

const Memoized = memo(ProjectsPageListItem);

export default Memoized;
