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
    Stepper,
    StepSeparator,
    StepStatus,
    Tag,
    TagLeftIcon,
    Text,
    Tooltip,
} from '@chakra-ui/react';
import { AlertCircle, HelpCircle } from 'lucide-react';
import { useMemo } from 'react';
import FlowchartSideMenuRuleSummaryWaitingGroups from './FlowchartSideMenuRuleSummaryWaitingGroups';
import { useGetRuleByRuleId } from './store/Flowchart.store.getters';

export type IRuleLogGroupWithId = IRuleLogGroup & { groupId: string };

function FlowchartSideMenuRuleSummary({
    ruleId,
    onChangeViewToApps,
    onSelectTask,
}: {
    ruleId: string | undefined;
    onChangeViewToApps: () => void;
    onSelectTask: (taskId: string) => void;
}) {
    const rule = useGetRuleByRuleId(ruleId);
    const { data, isLoading, isError } = useGetRuleLogByRuleId(ruleId);

    const { waitingGroups, archivedGroups, ambiguousGroups, processingGroups, failedGroups } = useMemo(() => {
        const waitingGroups: IRuleLogGroupWithId[] = [];
        const archivedGroups: IRuleLogGroupWithId[] = [];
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
                    if (group.taskStatus === ETaskStatus.RUNNING || group.taskStatus === ETaskStatus.RUNNING_SYNC) {
                        processingGroups.push({ groupId: groupId, ...group });
                    } else if (group.taskStatus === ETaskStatus.FAILED) {
                        failedGroups.push({ groupId: groupId, ...group });
                    }
                    break;
                case 'archived':
                    archivedGroups.push({ groupId: groupId, ...group });
                    break;
                default:
                    break;
            }
        });

        return {
            waitingGroups,
            archivedGroups,
            ambiguousGroups,
            processingGroups,
            failedGroups,
        };
    }, [data?.groups]);

    if (!rule) return <Text color="error">There was an error</Text>;

    if (isError) {
        return <Text color="error">There was an error getting rule info</Text>;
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
            <Box w="100%" display="flex" justifyContent="space-between" alignItems="center" mb="4">
                <Heading size="md">Rule Summary:</Heading>
                <Button w="180px" onClick={() => onChangeViewToApps()}>
                    View all jobs
                </Button>
            </Box>

            <Stepper index={4} orientation="vertical">
                <Step key={0}>
                    <StepIndicator w="3rem" h="3rem">
                        <StepStatus
                            complete={
                                <Box fontSize={waitingGroups.length > 999 ? 'sm' : '1.5rem'}>
                                    {waitingGroups.length}
                                </Box>
                            }
                        />
                    </StepIndicator>

                    <Box>
                        <Box mb="2">
                            <Heading size="sm">WAITING FOR DATA</Heading>
                            <Text fontSize="xs" color="muted">
                                Waiting on required inputs in order to process the data with this app. Note: If the
                                input data are coming from another app that is currently processing, this app will
                                automatically run once that app has completed successfully.
                            </Text>
                        </Box>
                        <Box display="flex" flexWrap="wrap">
                            {waitingGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <FlowchartSideMenuRuleSummaryWaitingGroups group={group} rule={rule} />
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(3rem / 2 - 1px)`, top: `calc(3rem + 4px)` }} />
                </Step>
                <Step key={1}>
                    <StepIndicator w="3rem" h="3rem">
                        <StepStatus
                            complete={
                                <Box fontSize={ambiguousGroups.length > 999 ? 'sm' : '1.5rem'}>
                                    {ambiguousGroups.length + failedGroups.length}
                                </Box>
                            }
                        />
                    </StepIndicator>

                    <Box>
                        <Box>
                            <Heading size="sm">REQUIRES ATTENTION</Heading>
                            <Text fontSize="xs" color="muted">
                                Some apps have failed or there are issues that need to be addressed in order to continue
                                processing
                            </Text>
                        </Box>
                        <Box display="flex" flexWrap="wrap">
                            {failedGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => onSelectTask(group.taskId)}
                                        bgColor="error"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'red.500' }}
                                    >
                                        <Tooltip label="There was an error processing this task">
                                            <TagLeftIcon fontSize="20">
                                                <AlertCircle />
                                            </TagLeftIcon>
                                        </Tooltip>
                                        {group.groupId || ''}
                                    </Tag>
                                </Box>
                            ))}
                            {ambiguousGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        bgColor="warning"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'yellow.600' }}
                                    >
                                        <Tooltip label="There are multiple valid inputs for this subject. Click to resolve this issue">
                                            <TagLeftIcon fontSize="20">
                                                <HelpCircle />
                                            </TagLeftIcon>
                                        </Tooltip>
                                        {group.groupId || ''}
                                    </Tag>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(3rem / 2 - 1px)`, top: `calc(3rem + 4px)` }} />
                </Step>
                <Step key={2}>
                    <StepIndicator w="3rem" h="3rem">
                        <StepStatus
                            complete={
                                <Box fontSize={processingGroups.length > 999 ? 'sm' : '1.5rem'}>
                                    {processingGroups.length}
                                </Box>
                            }
                        />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">PROCESSING</Heading>
                        <Text fontSize="xs" color="muted">
                            This data is currently being processed or is ready to be processed
                        </Text>
                        <Box>
                            {processingGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => onSelectTask(group.taskId)}
                                        bgColor="primary.400"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'primary.700' }}
                                    >
                                        {group.groupId || ''}
                                    </Tag>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(3rem / 2 - 1px)`, top: `calc(3rem + 4px)` }} />
                </Step>
                <Step key={3}>
                    <StepIndicator w="3rem" h="3rem">
                        <StepStatus
                            complete={
                                <Box fontSize={archivedGroups.length > 999 ? 'sm' : '1.5rem'}>
                                    {archivedGroups.length}
                                </Box>
                            }
                        />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">COMPLETE</Heading>
                        <Text fontSize="xs" color="muted">
                            Processing complete
                        </Text>
                        <Box display="flex" flexWrap="wrap">
                            {archivedGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => onSelectTask(group.taskId)}
                                        bgColor="success"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'green.700' }}
                                    >
                                        {group.groupId || ''}
                                    </Tag>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(3rem / 2 - 1px)`, top: `calc(3rem + 4px)` }} />
                </Step>
            </Stepper>
        </Box>
    );
}

export default FlowchartSideMenuRuleSummary;
