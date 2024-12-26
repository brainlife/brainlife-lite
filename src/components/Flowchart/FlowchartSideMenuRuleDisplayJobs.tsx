import { Box, Button, Divider, Heading, Text } from '@chakra-ui/react';
import FlowchartSideMenuSelectTask from './FlowchartSideMenuSelectTask';
import FlowchartSideMenuAppTask from './FlowchartSideMenuAppTask';
import { Dispatch, SetStateAction, useMemo } from 'react';
import { useGetTasksByRuleId } from './store/Flowchart.store.getters';
import { RuleDisplayView } from './FlowchartSideMenuRuleDisplay';

function FlowchartSideMenuRuleDisplayJobs({
    ruleId,
    onChangeView,
    selectedTaskId,
    onSelectTask,
}: {
    ruleId: string | undefined;
    selectedTaskId: string | undefined | null;
    onChangeView: Dispatch<SetStateAction<RuleDisplayView>>;
    onSelectTask: Dispatch<SetStateAction<null | undefined | string>>;
}) {
    const tasksForRule = useGetTasksByRuleId(ruleId);

    const selectedTask = useMemo(() => {
        if (!selectedTaskId) return null;

        return tasksForRule.find((t) => t._id === selectedTaskId) || null;
    }, [selectedTaskId, tasksForRule]);

    return (
        <Box color="black">
            <Box w="100%" display="flex" justifyContent="space-between" alignItems="center" mb="4">
                <Heading size="sm">Jobs:</Heading>
                <Button
                    w="140px"
                    size="sm"
                    onClick={() => {
                        onSelectTask(null);
                        onChangeView(RuleDisplayView.ruleSummaryView);
                    }}
                >
                    View rule summary
                </Button>
            </Box>
            <Box>
                <FlowchartSideMenuSelectTask
                    tasks={tasksForRule}
                    selectedTask={selectedTask}
                    onChange={(task) => {
                        onSelectTask(task._id);
                    }}
                />
                <Divider my="4" />

                {selectedTask ? (
                    <FlowchartSideMenuAppTask {...selectedTask} />
                ) : (
                    <Text color="warning" fontSize="sm">
                        {selectedTaskId === undefined ? 'Task not found (was it deleted?)' : 'No task selected'}
                    </Text>
                )}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuRuleDisplayJobs;
