import { Box } from '@chakra-ui/react';
import { Edge } from 'reactflow';
import { IEdgeData } from '../ProjectWorkflow.types';

function FlowchartSideMenuEdge({ onClose }: { selectedNode: Edge<IEdgeData>; onClose: () => void }) {
    return <Box>FlowchartSideMenuEdge</Box>;
}

export default FlowchartSideMenuEdge;
