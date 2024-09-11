import { Box, FormControl, Heading, Select, Stack, Text, Link as ChakraLink } from '@chakra-ui/react';
import { IDonutChartSegment } from '@components/DonutChart';
import PieChart from '@components/PieChart';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

enum EPieViewOptions {
    ALL = 'ALL',
    SUBJECT = 'SUBJECT',
    APP = 'APP',
    AUTOMATION = 'AUTOMATION',
    DATATYPE = 'DATATYPE',
}

enum EPieJobStatusOptions {
    ALL = 'ALL',
    FAILED = 'FAILED',
    SUCCESSFUL = 'SUCCESSFUL',
    REQUESTED = 'REQUESTED',
    RUNNING = 'RUNNING',
    STOPPED = 'STOPPED',
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ProjectWorkflowOverviewJobSummary({ stats }: { stats: any | undefined }) {
    const [viewOption, setViewOption] = useState(EPieViewOptions.ALL);
    const [viewOptionAssociatedItem, setViewOptionAssociatedItem] = useState<string>('');
    const [selectedJobStatusFilter, setSelectedJobStatusFilter] = useState(EPieJobStatusOptions.ALL);
    const [groupBy, setGroupBy] = useState(EPieViewOptions.ALL);

    const runProgress = useMemo(() => {
        const statsAsList: IDonutChartSegment[] = [];
        if (!stats) return statsAsList;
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

    const title = useMemo(() => {
        if (viewOption === EPieViewOptions.ALL) {
            if (selectedJobStatusFilter !== EPieJobStatusOptions.ALL) {
                if (groupBy !== EPieViewOptions.ALL) {
                    return `Filtering for ${selectedJobStatusFilter} jobs\n Grouping by ${groupBy}`;
                } else {
                    return `Filtering for ${selectedJobStatusFilter} jobs`;
                }
            }
            return 'Viewing all jobs';
        }
        if (viewOption === EPieViewOptions.SUBJECT) {
            return `Viewing Jobs for Subject ${viewOptionAssociatedItem ? `(${viewOptionAssociatedItem})` : ''}`;
        }
        if (viewOption === EPieViewOptions.APP) {
            return `Viewing Jobs for App ${viewOptionAssociatedItem ? `(${viewOptionAssociatedItem})` : ''}`;
        }
        if (viewOption === EPieViewOptions.AUTOMATION) {
            return `Viewing Jobs for Automation ${viewOptionAssociatedItem ? `(${viewOptionAssociatedItem})` : ''}`;
        }
        if (viewOption === EPieViewOptions.DATATYPE) {
            return `Viewing Jobs for Datatype ${viewOptionAssociatedItem ? `(${viewOptionAssociatedItem})` : ''}`;
        }
        return 'Job Summary';
    }, [groupBy, selectedJobStatusFilter, viewOption, viewOptionAssociatedItem]);

    if (runProgress.length === 0) {
        return (
            <Box fontSize="xs">
                <Text fontSize="xs" color="warning" display="inline">
                    No jobs for this project. To get started,{' '}
                </Text>
                <ChakraLink as={Link} to="pipelines" display="inline" color="primary">
                    click here to go to pipelines
                </ChakraLink>
            </Box>
        );
    }

    return (
        <Box display="flex" justifyContent="space-between">
            <Box display="flex" flexDirection="column" alignItems="center" w="160px">
                <PieChart segments={runProgress} width="150px" height="150px" />
                <Heading h="52px" whiteSpace="preserve-breaks" size="xs" textAlign="center">
                    {title}
                </Heading>
            </Box>
            <Box display="flex" alignItems="center">
                <Box>
                    <Stack direction="row">
                        <FormControl>
                            <Select
                                onChange={(e) => {
                                    setGroupBy(EPieViewOptions.ALL);
                                    setSelectedJobStatusFilter(EPieJobStatusOptions.ALL);
                                    setViewOptionAssociatedItem('');
                                    setViewOption(e.target.value as EPieViewOptions);
                                }}
                                value={viewOption}
                                size="xs"
                                variant="outline"
                            >
                                <option value={EPieViewOptions.ALL}>View jobs</option>
                                <option value={EPieViewOptions.SUBJECT}>View jobs for subject</option>
                                <option value={EPieViewOptions.AUTOMATION}>View jobs for automation</option>
                                <option value={EPieViewOptions.APP}>View jobs for app</option>
                                <option value={EPieViewOptions.DATATYPE}>View jobs for datatype</option>
                            </Select>
                        </FormControl>
                        {viewOption === EPieViewOptions.APP && (
                            <FormControl>
                                <Select
                                    value={viewOptionAssociatedItem}
                                    onChange={(e) => setViewOptionAssociatedItem(e.target.value)}
                                    placeholder="Select app"
                                    size="xs"
                                    variant="outline"
                                >
                                    <option value="Generate images of tensor">Generate images of tensor</option>
                                    <option value="Convert structural connectivity to wmc datatype">
                                        Convert assignments from structural connectivity to wmc datatype
                                    </option>
                                    <option value="Tractography quality check">Tractography quality check</option>
                                    <option value="Track Density Masks">Track Density Masks</option>
                                </Select>
                            </FormControl>
                        )}
                        {viewOption === EPieViewOptions.AUTOMATION && (
                            <FormControl>
                                <Select placeholder="Select pipeline" size="xs"></Select>
                            </FormControl>
                        )}
                        {viewOption === EPieViewOptions.DATATYPE && (
                            <FormControl>
                                <Select
                                    onChange={(e) => setViewOptionAssociatedItem(e.target.value)}
                                    placeholder="Select Datatype"
                                    size="xs"
                                >
                                    <option value="anat/t1w">anat/t1w</option>
                                    <option value="mask">mask</option>
                                </Select>
                            </FormControl>
                        )}
                        {viewOption === EPieViewOptions.SUBJECT && (
                            <FormControl>
                                <Select
                                    onChange={(e) => setViewOptionAssociatedItem(e.target.value)}
                                    placeholder="Select Subject"
                                    size="xs"
                                >
                                    <option value="1287323">Subject 1287323</option>
                                    <option value="1287324">Subject 1287324</option>
                                    <option value="1287325">Subject 1287325</option>
                                    <option value="1287326">Subject 1287326</option>
                                    <option value="1287327">Subject 1287327</option>
                                </Select>
                            </FormControl>
                        )}
                    </Stack>
                    {viewOption === EPieViewOptions.ALL && (
                        <FormControl my="2">
                            <Select
                                onChange={(e) => setSelectedJobStatusFilter(e.target.value as EPieJobStatusOptions)}
                                value={selectedJobStatusFilter}
                                size="xs"
                            >
                                <option value={EPieJobStatusOptions.ALL}>No filter</option>
                                <option value={EPieJobStatusOptions.RUNNING}>Filter for running jobs</option>
                                <option value={EPieJobStatusOptions.FAILED}>Filter for failed jobs</option>
                                <option value={EPieJobStatusOptions.SUCCESSFUL}>Filter for successful jobs</option>
                                <option value={EPieJobStatusOptions.REQUESTED}>Filter for requested jobs</option>
                                <option value={EPieJobStatusOptions.STOPPED}>Filter for stopped jobs</option>
                            </Select>
                        </FormControl>
                    )}
                    {viewOption === EPieViewOptions.ALL && selectedJobStatusFilter !== EPieJobStatusOptions.ALL && (
                        <FormControl my="2">
                            <Select
                                size="xs"
                                value={groupBy}
                                onChange={(e) => setGroupBy(e.target.value as EPieViewOptions)}
                            >
                                <option value={EPieViewOptions.ALL}>No group</option>
                                <option value={EPieViewOptions.AUTOMATION}>Group jobs by Automation</option>
                                <option value={EPieViewOptions.APP}>Group jobs by App</option>
                                <option value={EPieViewOptions.DATATYPE}>Group jobs by Datatype</option>
                                <option value={EPieViewOptions.SUBJECT}>Group jobs by Subject</option>
                            </Select>
                        </FormControl>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectWorkflowOverviewJobSummary;
