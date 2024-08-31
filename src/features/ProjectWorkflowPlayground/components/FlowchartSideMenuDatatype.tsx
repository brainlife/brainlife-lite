import { Box } from '@chakra-ui/react';
import { INodeDatatypeData } from '../ProjectWorkflow.types';
import { Node } from 'reactflow';

function FlowchartSideMenuDatatype({
    selectedNode,
    onClose,
}: {
    selectedNode: Node<INodeDatatypeData>;
    onClose: () => void;
}) {
    return <Box>FlowchartSideMenuDatatype</Box>;
}

export default FlowchartSideMenuDatatype;
