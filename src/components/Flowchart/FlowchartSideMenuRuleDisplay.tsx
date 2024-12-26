import { IRule } from '@/models/Pipeline.model';
import { Box } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import FlowchartSideMenuRuleDisplaySummary from './FlowchartSideMenuRuleDisplaySummary';
import FlowchartSideMenuRuleDisplayJobs from './FlowchartSideMenuRuleDisplayJobs';
import { INodeAppData } from './Flowchart.types';
import { Node } from 'reactflow';
import FlowchartSideMenuRuleResolveAmbiguousCases from './FlowchartSideMenuRuleResolveAmbiguousCases';

export enum RuleDisplayView {
    jobsView = 'jobsView',
    ruleSummaryView = 'ruleSummaryView',
    resolveAmbiguousCaseView = 'resolveAmbiguousCaseView',
}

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
    const [view, setView] = useState<RuleDisplayView>(RuleDisplayView.ruleSummaryView);
    const [selectedTaskOrGroupId, setSelectedTaskOrGroupId] = useState<string | null | undefined>(); // null means we reset selection, undefined means not found
    useEffect(() => {
        setSelectedTaskOrGroupId(null);
    }, [rule?._id]);

    return (
        <Box bgColor="white" borderRadius="md" p="4" flexGrow="1" mt="2">
            {view === RuleDisplayView.ruleSummaryView ? (
                <FlowchartSideMenuRuleDisplaySummary
                    ruleId={selectedNode.data.ruleId}
                    onChangeView={setView}
                    onSelectTaskOrGroupId={setSelectedTaskOrGroupId}
                />
            ) : view === RuleDisplayView.resolveAmbiguousCaseView ? (
                <FlowchartSideMenuRuleResolveAmbiguousCases
                    ruleId={selectedNode.data.ruleId}
                    appId={selectedNode.data.appId}
                    groupId={selectedTaskOrGroupId}
                    onChangeView={setView}
                />
            ) : (
                <FlowchartSideMenuRuleDisplayJobs
                    ruleId={selectedNode.data.ruleId}
                    onChangeView={setView}
                    selectedTaskId={selectedTaskOrGroupId}
                    onSelectTask={setSelectedTaskOrGroupId}
                />
            )}
        </Box>
    );
}

export default FlowchartSideMenuRuleDisplay;
