import { ProcessesTableLocalStorage } from '@/features/ProjectProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import useGetRuleLogByRuleId, { IRuleLogGroup } from '@/hooks/useGetRuleLog';
import { IApp } from '@/models/App.model';
import { ETaskStatus } from '@/models/Instance.model';
import {
    Box,
    Button,
    Heading,
    Skeleton,
    SkeletonCircle,
    SkeletonText,
    Step,
    StepIndicator,
    StepNumber,
    Stepper,
    StepSeparator,
    StepStatus,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Tr,
} from '@chakra-ui/react';
import { Cog } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import FlowchartSideMenuRuleSummaryWaitingGroups from './FlowchartSideMenuRuleSummaryWaitingGroups';
import { useGetRuleByRuleId } from './store/Flowchart.store.getters';
import { getLogStatusGroupsForRuleLog } from './utils/utils';

export type IRuleLogGroupWithId = IRuleLogGroup & { groupId: string };

function FlowchartSideMenuRuleDisplaySummary({ ruleId }: { ruleId: string | undefined }) {
    const rule = useGetRuleByRuleId(ruleId);
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { data: ruleLog, isLoading, isError } = useGetRuleLogByRuleId(ruleId);

    const { waitingGroups, completeGroups, ambiguousGroups, processingGroups, failedGroups } = useMemo(() => {
        return getLogStatusGroupsForRuleLog(ruleLog);
    }, [ruleLog]);

    if (!rule) return <Text color="error">There was an error</Text>;

    if (isError) {
        return <Text color="error">Could not get rule status</Text>;
    }

    if (isLoading) {
        return (
            <Box bgColor="white" p="4" borderRadius="md">
                <Box display="flex" mb="4">
                    <Box display="flex" alignItems="center">
                        <SkeletonCircle w="60px" h="60px" mr="4" />
                    </Box>
                    <Box display="flex" flexDirection="column" w="100%">
                        <Skeleton h="30px" mb="2" w="100%" />
                        <SkeletonText w="100%" noOfLines={2} />
                    </Box>
                </Box>
                <Box display="flex" mb="4">
                    <Box display="flex" alignItems="center">
                        <SkeletonCircle w="60px" h="60px" mr="4" />
                    </Box>
                    <Box display="flex" flexDirection="column" w="100%">
                        <Skeleton h="30px" mb="2" w="100%" />
                        <SkeletonText w="100%" noOfLines={2} />
                    </Box>
                </Box>
                <Box display="flex" mb="4">
                    <Box display="flex" alignItems="center">
                        <SkeletonCircle w="60px" h="60px" mr="4" />
                    </Box>
                    <Box display="flex" flexDirection="column" w="100%">
                        <Skeleton h="30px" mb="2" w="100%" />
                        <SkeletonText w="100%" noOfLines={2} />
                    </Box>
                </Box>
                <Box display="flex" mb="4">
                    <Box display="flex" alignItems="center">
                        <SkeletonCircle w="60px" h="60px" mr="4" />
                    </Box>
                    <Box display="flex" flexDirection="column" w="100%">
                        <Skeleton h="30px" mb="2" w="100%" />
                        <SkeletonText w="100%" noOfLines={2} />
                    </Box>
                </Box>
            </Box>
        );
    }

    if (!rule.active) {
        return <Text color="warning">This rule is inactive</Text>;
    }

    return (
        <Box bgColor="white" borderRadius="md" p="4" flexGrow="1" mt="2" color="black" w="100%">
            <Box w="100%" display="flex" justifyContent="space-between" alignItems="center" mb="2">
                <Heading mb="2" size="sm">
                    Rule Summary:
                </Heading>
                <Button
                    size="sm"
                    variant="solid"
                    colorScheme="primary"
                    onClick={() => {
                        if (!projectId) return;
                        ProcessesTableLocalStorage.updateColumnFilters(projectId, [
                            { id: 'App', value: (rule.app as IApp)?.name },
                        ]);
                        navigate(`/projects/${projectId}/processing/processes`);
                    }}
                >
                    <Cog size={16} style={{ marginRight: '4px' }} />
                    View rule processes
                </Button>
            </Box>

            <Stepper index={4} orientation="vertical">
                <Step key={0} style={{ width: '100%' }}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box width="100%">
                        <Box mb="2">
                            <Heading size="xs">WAITING FOR DATA</Heading>
                            <Text fontSize="xs" color="muted" mb="2">
                                Waiting on required inputs in order to process the data with this app. Note: If the
                                input data are coming from another app that is currently processing, this app will
                                automatically run once that app has completed successfully.
                            </Text>
                        </Box>

                        <TableContainer maxHeight="160px" overflowY="auto" sx={{ scrollbarColor: 'grey white' }}>
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {waitingGroups.map((group, index) => (
                                        <FlowchartSideMenuRuleSummaryWaitingGroups
                                            key={group.groupId}
                                            index={index + 1}
                                            group={group}
                                            rule={rule}
                                        />
                                    ))}
                                </Tbody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
                <Step key={1} style={{ width: '100%' }}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box width="100%">
                        <Box>
                            <Heading size="xs">REQUIRES ATTENTION</Heading>
                            <Text fontSize="xs" color="muted" mb="2">
                                Some apps have failed or there are issues that need to be addressed in order to continue
                                processing
                            </Text>
                        </Box>
                        <TableContainer maxHeight="160px" overflowY="auto" sx={{ scrollbarColor: 'grey white' }}>
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {failedGroups.map((group, index) => (
                                        <Tr
                                            key={group.groupId}
                                            bgColor="error"
                                            color="currBgColor"
                                            _hover={{ bgColor: 'red.500', cursor: 'pointer' }}
                                            onClick={() => {
                                                if (!projectId) return;
                                                ProcessesTableLocalStorage.clear(projectId);
                                                navigate(
                                                    `/projects/${projectId}/processing/processes?type=pipeline&id=${group.taskId}`
                                                );
                                            }}
                                        >
                                            <Td width="50px">{index + 1}</Td>
                                            <Td>{group.groupId}</Td>
                                        </Tr>
                                    ))}
                                    {ambiguousGroups.map((group, index) => (
                                        <Tr
                                            key={group.groupId}
                                            onClick={() => {
                                                navigate(
                                                    `/projects/${projectId}/processing/processes?type=ambiguous&id=${group.groupId}`
                                                );
                                            }}
                                            bgColor="warning"
                                            color="currBgColor"
                                            _hover={{ bgColor: 'yellow.600', cursor: 'pointer' }}
                                        >
                                            <Td width="50px">{failedGroups.length + index + 1}</Td>
                                            <Td>{group.groupId}</Td>
                                        </Tr>
                                    ))}
                                </Tbody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
                <Step key={2} style={{ width: '100%' }}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box width="100%">
                        <Heading size="xs">READY FOR PROCESSING</Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            This data is currently being processed or is ready to be processed. If the resource is
                            stuck, check that resources have been assigned to the app and project.
                        </Text>

                        <TableContainer maxHeight="160px" overflowY="auto" sx={{ scrollbarColor: 'grey white' }}>
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {processingGroups.map((group, index) => (
                                        <Tr
                                            key={group.groupId}
                                            onClick={() => {
                                                if (!projectId) return;
                                                ProcessesTableLocalStorage.clear(projectId);
                                                navigate(
                                                    `/projects/${projectId}/processing/processes?type=pipeline&id=${group.taskId}`
                                                );
                                            }}
                                            bgColor={
                                                group.taskStatus === ETaskStatus.REQUESTED ? '#50bfff' : 'primary.500'
                                            }
                                            color="currBgColor"
                                            _hover={{ bgColor: 'primary.500', cursor: 'pointer' }}
                                        >
                                            <Td width="50px">{index + 1}</Td>
                                            <Td>{group.groupId}</Td>
                                        </Tr>
                                    ))}
                                </Tbody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
                <Step key={3} style={{ width: '100%' }}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box width="100%">
                        <Heading size="xs">COMPLETE</Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            Processing complete
                        </Text>

                        <TableContainer maxHeight="160px" overflowY="auto" sx={{ scrollbarColor: 'grey white' }}>
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {completeGroups.map((group, index) => (
                                        <Tr
                                            onClick={() => {
                                                if (!projectId) return;
                                                ProcessesTableLocalStorage.clear(projectId);
                                                navigate(
                                                    `/projects/${projectId}/processing/processes?type=pipeline&id=${group.taskId}`
                                                );
                                            }}
                                            key={group.groupId}
                                            bgColor="success"
                                            color="currBgColor"
                                            _hover={{ bgColor: 'green.700', cursor: 'pointer' }}
                                        >
                                            <Td width="50px">{index + 1}</Td>
                                            <Td>{group.groupId}</Td>
                                        </Tr>
                                    ))}
                                </Tbody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
            </Stepper>
        </Box>
    );
}

export default FlowchartSideMenuRuleDisplaySummary;
