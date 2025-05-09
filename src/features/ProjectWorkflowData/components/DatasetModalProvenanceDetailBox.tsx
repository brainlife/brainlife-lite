import { Box, Heading, Text } from '@chakra-ui/react';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import { Edge, Node, useOnSelectionChange } from 'reactflow';
import { useCallback, useState } from 'react';
import { IProvDatasetNode, IProvOutputNode, IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import './DatasetModalProvenanceDetailBox.styles.css';
import Datatype from '@/components/Datatype';
import DatasetModalProvenanceDetailBoxDataset from './DatasetModalProvenanceDetailBoxDataset';
import DatasetModalProvenanceDetailBoxOutput from './DatasetModalProvenanceDetailBoxOutput';
import DatasetModalProvenanceDetailBoxUser from './DatasetModalProvenanceDetailBoxUser';
import DatasetModalProvenanceDetailBoxTask from './DatasetModalProvenanceDetailBoxTask';

function DatasetModalProvenanceDetailBox({ focusedNode }: { focusedNode: Node<IProvenanceFlowchartNodeData> | null }) {
    const [selectedNode, setSelectedNode] = useState<Node<IProvenanceFlowchartNodeData>>();

    const onChange = useCallback(({ nodes }: { nodes: Node<IProvenanceFlowchartNodeData>[]; edges: Edge[] }) => {
        setSelectedNode(nodes[0]);
    }, []);

    useOnSelectionChange({
        onChange,
    });

    const nodeToShow = focusedNode ? focusedNode : selectedNode || focusedNode;

    if (!nodeToShow) return null;
    if (!nodeToShow?.type) return null;

    if (nodeToShow.type === EProvenanceFlowchartType.DATASET) {
        return <DatasetModalProvenanceDetailBoxDataset node={nodeToShow.data.node as IProvDatasetNode} />;
    } else if (nodeToShow.type === EProvenanceFlowchartType.STORAGE) {
        const typedNode = nodeToShow?.data.node as IProvDatasetNode;
        return (
            <Box className="detail-box" borderColor="gray.500">
                <Heading mb="4px" size="sm" color="gray.500">
                    Storage
                </Heading>
                <Heading size="xs">{typedNode.storage || ''}</Heading>
                {typedNode.storageLocation && <Text fontSize="small">{typedNode.storageLocation}</Text>}
            </Box>
        );
    } else if (nodeToShow.type === EProvenanceFlowchartType.OUTPUT) {
        return <DatasetModalProvenanceDetailBoxOutput node={nodeToShow.data.node as IProvOutputNode} />;
    } else if (nodeToShow.type === EProvenanceFlowchartType.USER) {
        return <DatasetModalProvenanceDetailBoxUser node={nodeToShow.data.node as IProvTaskNode} />;
    } else if (nodeToShow.type === EProvenanceFlowchartType.TASK) {
        return <DatasetModalProvenanceDetailBoxTask node={nodeToShow.data.node as IProvTaskNode} />;
    }
}

export default DatasetModalProvenanceDetailBox;
