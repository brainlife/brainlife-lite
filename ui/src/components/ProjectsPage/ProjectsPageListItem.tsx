import { Avatar, Badge, Box, Heading, Text } from '@chakra-ui/react';
import { BrainCog, LockKeyhole, PersonStanding } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IProject } from '../../hooks/useGetProjects';
import DonutChart, { IDonutChartSegement } from '../DonutChart';
import prettyBytes from 'pretty-bytes';

function ProjectsPageListItem(project: IProject) {
    const { name, desc, avatar, stats, create_date, access, _id } = project;

    const isPrivate = useMemo(() => {
        return access === 'private';
    }, [access]);

    const prettyFileSize = useMemo(() => {
        const prettyByteResult = prettyBytes(stats?.datasets?.size || 0);
        return ` (${prettyByteResult})`;
    }, [stats?.datasets?.size]);

    const runProgress = useMemo(() => {
        const statsAsList: IDonutChartSegement[] = [];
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
        <Box
            as={Link}
            to={`/projects/${_id}`}
            display="flex"
            alignItems="center"
            mb="3"
            p="2"
            borderRadius="md"
            transition="ease-in-out 0.2s"
            _hover={{
                bgColor: 'hover',
                transition: 'ease-in-out 0.2s',
            }}
        >
            <Box mr="2" display="flex" justifyContent="center" alignItems="center">
                <DonutChart segments={runProgress} />
                <Avatar mb="2px" ml="2px" position="absolute" w="40px" h="40px" src={avatar} />
            </Box>
            <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                <Box mb="1">
                    <Badge color="primary" p="3px" fontSize="sm">
                        Created: {new Date(create_date).toLocaleDateString()}
                    </Badge>
                </Box>
                <Heading color="primary" size="md" mb="1" display="flex" alignItems="center">
                    {isPrivate ? <LockKeyhole color="orange" style={{ marginRight: '6px' }} /> : <></>}
                    {name}
                </Heading>
                <Text fontSize="sm" mb="1" color="muted" noOfLines={2}>
                    {desc}
                </Text>
                <Box display="flex" color="primary">
                    <Text display="flex" fontSize="sm" w="150px">
                        <PersonStanding /> {stats?.datasets?.subject_count || 0} subjects
                    </Text>
                    <Text display="flex" fontSize="sm" w="260px">
                        <BrainCog style={{ marginRight: '4px' }} /> {stats?.datasets?.count || 0} data objects
                        {prettyFileSize}
                    </Text>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectsPageListItem;
