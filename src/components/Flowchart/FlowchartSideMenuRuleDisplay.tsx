import { Box } from '@chakra-ui/react';
import { Node } from 'reactflow';
import { INodeAppData } from './Flowchart.types';
import FlowchartSideMenuRuleDisplaySummary from './FlowchartSideMenuRuleDisplaySummary';

function FlowchartSideMenuRuleDisplay({ selectedNode }: { selectedNode: Node<INodeAppData> }) {
    return (
        <Box bgColor="white" borderRadius="md" p="4" flexGrow="1" mt="2">
            <FlowchartSideMenuRuleDisplaySummary ruleId={selectedNode.data.ruleId} />
        </Box>
    );
}

export default FlowchartSideMenuRuleDisplay;
