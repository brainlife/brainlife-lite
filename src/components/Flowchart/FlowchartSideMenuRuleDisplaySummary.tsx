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
    Tag,
    TagLeftIcon,
    Text,
    Tooltip,
} from '@chakra-ui/react';
import { AlertCircle, CheckCircle, CircleEllipsis } from 'lucide-react';
import { Dispatch, SetStateAction, useMemo } from 'react';
import FlowchartSideMenuRuleSummaryWaitingGroups from './FlowchartSideMenuRuleSummaryWaitingGroups';
import { useGetRuleByRuleId } from './store/Flowchart.store.getters';
import { RuleDisplayView } from './FlowchartSideMenuRuleDisplay';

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
                <Step key={0}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Box mb="2">
                            <Heading size="xs">WAITING FOR DATA</Heading>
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

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
                <Step key={1}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Box>
                            <Heading size="xs">REQUIRES ATTENTION</Heading>
                            <Text fontSize="xs" color="muted">
                                Some apps have failed or there are issues that need to be addressed in order to continue
                                processing
                            </Text>
                        </Box>
                        <Box display="flex" flexWrap="wrap">
                            {failedGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => openJobView(group.taskId)}
                                        bgColor="error"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'red.500' }}
                                    >
                                        <Tooltip label="There was an error processing this task">
                                            <TagLeftIcon fontSize="14">
                                                <AlertCircle />
                                            </TagLeftIcon>
                                        </Tooltip>
                                        <Heading fontSize="xs">{group.groupId || ''}</Heading>
                                    </Tag>
                                </Box>
                            ))}
                            {ambiguousGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => {
                                            onSelectTaskOrGroupId(group.groupId);
                                            onChangeView(RuleDisplayView.resolveAmbiguousCaseView);
                                        }}
                                        bgColor="warning"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'yellow.600' }}
                                    >
                                        <Tooltip label="There are multiple valid inputs for this subject. Click to resolve this issue">
                                            <TagLeftIcon fontSize="14">
                                                <AlertCircle />
                                            </TagLeftIcon>
                                        </Tooltip>
                                        <Heading fontSize="xs">{group.groupId || ''}</Heading>
                                    </Tag>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
                <Step key={2}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="xs">READY FOR PROCESSING</Heading>
                        <Text fontSize="xs" color="muted">
                            This data is currently being processed or is ready to be processed. If the resource is
                            stuck, check that resources have been assigned to the app and project.
                        </Text>
                        <Box>
                            {processingGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => openJobView(group.taskId)}
                                        bgColor={group.taskStatus === ETaskStatus.REQUESTED ? '#50bfff' : 'primary.500'}
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'primary.500' }}
                                    >
                                        <Tooltip
                                            label={
                                                group.taskStatus === ETaskStatus.REQUESTED
                                                    ? 'This task is currently requested'
                                                    : 'This task is currently running'
                                            }
                                        >
                                            <TagLeftIcon fontSize="14">
                                                <CircleEllipsis />
                                            </TagLeftIcon>
                                        </Tooltip>
                                        <Heading fontSize="xs">{group.groupId || ''}</Heading>
                                    </Tag>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
                <Step key={3}>
                    <StepIndicator w="2.5rem" h="2.5rem">
                        <StepStatus complete={<StepNumber />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="xs">COMPLETE</Heading>
                        <Text fontSize="xs" color="muted">
                            Processing complete
                        </Text>
                        <Box display="flex" flexWrap="wrap">
                            {completeGroups.map((group) => (
                                <Box key={group.groupId} m="1">
                                    <Tag
                                        onClick={() => openJobView(group.taskId)}
                                        bgColor="success"
                                        color="currBgColor"
                                        size="lg"
                                        cursor="pointer"
                                        _hover={{ bgColor: 'green.700' }}
                                    >
                                        <Tooltip label="This ran successfully">
                                            <TagLeftIcon fontSize="14">
                                                <CheckCircle />
                                            </TagLeftIcon>
                                        </Tooltip>
                                        <Heading fontSize="xs">{group.groupId || ''}</Heading>
                                    </Tag>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    <StepSeparator style={{ left: `calc(2.5rem / 2 - 1px)`, top: `calc(2.5rem + 4px)` }} />
                </Step>
            </Stepper>
        </Box>
    );
}

export default FlowchartSideMenuRuleDisplaySummary;
