import { IRule } from '@/models/Pipeline.model';
import { Box } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import FlowchartSideMenuRuleDisplaySummary from './FlowchartSideMenuRuleDisplaySummary';
import FlowchartSideMenuRuleDisplayJobs from './FlowchartSideMenuRuleDisplayJobs';
import { INodeAppData } from './Flowchart.types';
import { Node } from 'reactflow';

function FlowchartSideMenuRuleDisplay({
    rule,
    selectedNode,
}: {
    rule:
        | (IRule & {
              appRuleIdentifier: string;
          })
        | undefined;
    selectedNode: Node<INodeAppData>;
}) {
    const [view, setView] = useState<'apps' | 'rule'>('rule');
    const [selectedTaskId, setSelectedTaskId] = useState<string | null | undefined>(); // null means we reset selection, undefined means not found

    const handleSelectTask = (taskId: string) => {
        setSelectedTaskId(taskId);
        setView('apps');
    };

    const handleSwitchViewToApps = () => {
        setSelectedTaskId(null);
        setView('apps');
    };

    useEffect(() => {
        setSelectedTaskId(null);
    }, [rule?._id]);

    return (
        <Box bgColor="white" borderRadius="md" p="4" flexGrow="1" mt="2">
            {view === 'rule' ? (
                <FlowchartSideMenuRuleDisplaySummary
                    ruleId={selectedNode.data.ruleId}
                    onChangeViewToApps={handleSwitchViewToApps}
                    onSelectTask={handleSelectTask}
                />
            ) : (
                <FlowchartSideMenuRuleDisplayJobs
                    ruleId={selectedNode.data.ruleId}
                    onChangeView={setView}
                    selectedTaskId={selectedTaskId}
                    onSelectTask={setSelectedTaskId}
                />
            )}
        </Box>
    );
}

export default FlowchartSideMenuRuleDisplay;
