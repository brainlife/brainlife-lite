import useGetRuleLogByRuleId, { IRuleLogGroup } from '@/hooks/useGetRuleLog';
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
    Tooltip,
    Tr,
} from '@chakra-ui/react';
import { Dispatch, SetStateAction, useMemo } from 'react';
import { RuleDisplayView } from './FlowchartSideMenuRuleDisplay';
import FlowchartSideMenuRuleSummaryWaitingGroups from './FlowchartSideMenuRuleSummaryWaitingGroups';
import { useGetRuleByRuleId } from './store/Flowchart.store.getters';

export type IRuleLogGroupWithId = IRuleLogGroup & { groupId: string };

function FlowchartSideMenuRuleDisplaySummary({
    ruleId,
    onChangeView,
    onSelectTaskOrGroupId,
}: {
    ruleId: string | undefined;
    onChangeView: Dispatch<SetStateAction<RuleDisplayView>>;
    onSelectTaskOrGroupId: Dispatch<SetStateAction<null | undefined | string>>;
}) {
    const rule = useGetRuleByRuleId(ruleId);
    const { data, isLoading, isError } = useGetRuleLogByRuleId(ruleId);

    const openJobView = (taskId: string) => {
        onSelectTaskOrGroupId(taskId);
        onChangeView(RuleDisplayView.jobsView);
    };

    const { waitingGroups, completeGroups, ambiguousGroups, processingGroups, failedGroups } = useMemo(() => {
        const waitingGroups: IRuleLogGroupWithId[] = [];
        const completeGroups: IRuleLogGroupWithId[] = [];
        const ambiguousGroups: IRuleLogGroupWithId[] = [];
        const processingGroups: IRuleLogGroupWithId[] = [];
        const failedGroups: IRuleLogGroupWithId[] = [];
        Object.entries(data?.groups || {}).forEach(([groupId, group]) => {
            switch (group.state) {
                case 'waiting':
                case 'toomanytasks':
                    waitingGroups.push({ groupId: groupId, ...group });
                    break;
                case 'ambiguous':
                    ambiguousGroups.push({ groupId: groupId, ...group });
                    break;
                case 'submitted':
                case 'processing':
                    if (
                        group.taskStatus === ETaskStatus.RUNNING ||
                        group.taskStatus === ETaskStatus.RUNNING_SYNC ||
                        group.taskStatus === ETaskStatus.REQUESTED
                    ) {
                        processingGroups.push({ groupId: groupId, ...group });
                    } else if (group.taskStatus === ETaskStatus.FAILED) {
                        failedGroups.push({ groupId: groupId, ...group });
                    } else if (group.taskStatus === ETaskStatus.FINISHED) {
                        completeGroups.push({ groupId: groupId, ...group });
                    }
                    break;
                case 'archived':
                    completeGroups.push({ groupId: groupId, ...group });
                    break;
                default:
                    break;
            }
        });

        return {
            waitingGroups,
            completeGroups,
            ambiguousGroups,
            processingGroups,
            failedGroups,
        };
    }, [data?.groups]);

    if (!rule) return <Text color="error">There was an error</Text>;

    if (isError) {
        return <Text color="error">Could not get rule status</Text>;
    }

    if (isLoading) {
        return (
            <>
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
            </>
        );
    }

    return (
        <Box color="black" h="100%" w="100%">
            <Box w="100%" display="flex" justifyContent="space-between" alignItems="center" mb="2">
                <Heading mb="2" size="sm">
                    Rule Summary:
                </Heading>
                <Button size="sm" w="140px" onClick={() => onChangeView(RuleDisplayView.jobsView)}>
                    View all jobs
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

                        <TableContainer maxHeight="160px" overflowY="auto">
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
                        <TableContainer maxHeight="160px" overflowY="auto">
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {failedGroups.map((group, index) => (
                                        <Tooltip
                                            label="There was an error processing this task"
                                            placement="top"
                                            key={group.groupId}
                                        >
                                            <Tr
                                                bgColor="error"
                                                color="currBgColor"
                                                _hover={{ bgColor: 'red.500', cursor: 'pointer' }}
                                                onClick={() => openJobView(group.taskId)}
                                            >
                                                <Td width="50px">{index + 1}</Td>
                                                <Td>{group.groupId}</Td>
                                            </Tr>
                                        </Tooltip>
                                    ))}
                                    {ambiguousGroups.map((group, index) => (
                                        <Tooltip
                                            label="There are multiple valid inputs for this subject. Click to resolve this issue"
                                            placement="top"
                                            key={group.groupId}
                                        >
                                            <Tr
                                                onClick={() => {
                                                    onSelectTaskOrGroupId(group.groupId);
                                                    onChangeView(RuleDisplayView.resolveAmbiguousCaseView);
                                                }}
                                                bgColor="warning"
                                                color="currBgColor"
                                                _hover={{ bgColor: 'yellow.600', cursor: 'pointer' }}
                                            >
                                                <Td width="50px">{failedGroups.length + index + 1}</Td>
                                                <Td>{group.groupId}</Td>
                                            </Tr>
                                        </Tooltip>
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

                        <TableContainer maxHeight="160px" overflowY="auto">
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {processingGroups.map((group, index) => (
                                        <Tooltip
                                            key={group.groupId}
                                            label={
                                                group.taskStatus === ETaskStatus.REQUESTED
                                                    ? 'This task is currently requested'
                                                    : 'This task is currently running'
                                            }
                                        >
                                            <Tr
                                                onClick={() => openJobView(group.taskId)}
                                                bgColor={
                                                    group.taskStatus === ETaskStatus.REQUESTED
                                                        ? '#50bfff'
                                                        : 'primary.500'
                                                }
                                                color="currBgColor"
                                                _hover={{ bgColor: 'primary.500', cursor: 'pointer' }}
                                            >
                                                <Td width="50px">{index + 1}</Td>
                                                <Td>{group.groupId}</Td>
                                            </Tr>
                                        </Tooltip>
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

                        <TableContainer maxHeight="160px" overflowY="auto">
                            <Table variant="simple" size="sm">
                                <Tbody>
                                    {completeGroups.map((group, index) => (
                                        <Tr
                                            onClick={() => openJobView(group.taskId)}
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
