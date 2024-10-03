import useGetRuleLogByRuleId, { IRuleLogGroup } from '@/hooks/useGetRuleLog';
import {
    Box,
    Heading,
    Skeleton,
    SkeletonCircle,
    SkeletonText,
    Stat,
    StatHelpText,
    StatLabel,
    StatNumber,
    Step,
    StepIndicator,
    Stepper,
    StepSeparator,
    StepStatus,
    Text,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import FlowchartSideMenuRuleSummaryWaitingGroups from './FlowchartSideMenuRuleSummaryWaitingGroups';
import { useGetRuleByRuleId } from './store/Flowchart.store.getters';

export type IRuleLogGroupWithId = IRuleLogGroup & { groupId: string };

function FlowchartSideMenuRuleSummary({ ruleId }: { ruleId: string | undefined }) {
    const rule = useGetRuleByRuleId(ruleId);
    console.log(rule);
    const { data, isLoading, isError } = useGetRuleLogByRuleId(ruleId);

    const numGroups = data?.root?.groupCount ?? 0;
    const { waitingGroups, archivedGroups, ambiguousGroups, processingGroups } = useMemo(() => {
        const waitingGroups: IRuleLogGroupWithId[] = [];
        const archivedGroups: IRuleLogGroupWithId[] = [];
        const ambiguousGroups: IRuleLogGroupWithId[] = [];
        const processingGroups: IRuleLogGroupWithId[] = [];
        Object.entries(data?.groups || {}).forEach(([groupId, group]) => {
            if (group.state === 'waiting') waitingGroups.push({ groupId: groupId, ...group });
            else if (group.state === 'archived') archivedGroups.push({ groupId: groupId, ...group });
            else if (group.state === 'ambiguous') ambiguousGroups.push({ groupId: groupId, ...group });
            else if (group.state === 'processing' || group.state === 'submitted')
                processingGroups.push({ groupId: groupId, ...group });
        });

        return {
            waitingGroups,
            archivedGroups,
            ambiguousGroups,
            processingGroups,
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
            <Box mb="4">
                <Stat>
                    <StatLabel fontSize="1rem">Total Tracked Groups:</StatLabel>
                    {isLoading ? <Skeleton h="40px" /> : <StatNumber mx="2">{numGroups}</StatNumber>}
                    <StatHelpText fontSize="sm" color="muted">
                        Brainlife processes data by unique subject/session groupings. This number represents all
                        subject/session groupings considered for processing by this rule.
                    </StatHelpText>
                </Stat>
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
                            <Heading size="sm" mb="1">
                                WAITING FOR DATA
                            </Heading>
                            <Text fontSize="xs" color="muted">
                                Brainlife processes data by unique subject/session groupings. This number represents all
                                groups considered for processing by this rule.
                            </Text>
                        </Box>
                        <Box display="flex" flexWrap="wrap">
                            {waitingGroups.map((group) => (
                                <Box key={group.groupId} m="2">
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
                                    {ambiguousGroups.length}
                                </Box>
                            }
                        />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm" mb="1">
                            REQUIRES ACTION
                        </Heading>
                        <Text fontSize="xs" color="muted">
                            Brainlife processes data by unique subject/session groupings. This number represents all
                            groups considered for processing by this rule.
                        </Text>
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
                        <Heading size="sm" mb="1">
                            PROCESSING
                        </Heading>
                        <Text fontSize="xs" color="muted">
                            Brainlife processes data by unique subject/session groupings. This number represents all
                            groups considered for processing by this rule.
                        </Text>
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
                        <Heading size="sm" mb="1">
                            COMPLETE
                        </Heading>
                        <Text fontSize="xs" color="muted">
                            Brainlife processes data by unique subject/session groupings. This number represents all
                            groups considered for processing by this rule.
                        </Text>
                    </Box>

                    <StepSeparator style={{ left: `calc(3rem / 2 - 1px)`, top: `calc(3rem + 4px)` }} />
                </Step>
            </Stepper>
        </Box>
    );
}

export default FlowchartSideMenuRuleSummary;
