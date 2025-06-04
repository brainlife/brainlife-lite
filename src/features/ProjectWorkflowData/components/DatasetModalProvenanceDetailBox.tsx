import { Box, Heading, Text } from '@chakra-ui/react';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import { Edge, Node, useOnSelectionChange, useStoreApi } from 'reactflow';
import { useCallback, useState } from 'react';
import { IProv, IProvDatasetNode, IProvOutputNode, IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import './DatasetModalProvenanceDetailBox.styles.css';
import DatasetModalProvenanceDetailBoxDataset from './DatasetModalProvenanceDetailBoxDataset';
import DatasetModalProvenanceDetailBoxOutput from './DatasetModalProvenanceDetailBoxOutput';
import DatasetModalProvenanceDetailBoxUser from './DatasetModalProvenanceDetailBoxUser';
import DatasetModalProvenanceDetailBoxTask from './DatasetModalProvenanceDetailBoxTask';
import DatasetModalProvenanceDetailBoxEdge from './DatasetModalProvenanceDetailBoxEdge';

function DatasetModalProvenanceDetailBox({ showFullGraph }: { showFullGraph: boolean }) {
    const [selected, setSelected] = useState<{
        selectedType: 'node' | 'edge';
        selected: Node<IProvenanceFlowchartNodeData> | Edge<IProv['edges'][0]>;
    }>();

    const onChange = useCallback(
        ({ nodes, edges }: { nodes: Node<IProvenanceFlowchartNodeData>[]; edges: Edge<IProv['edges'][0]>[] }) => {
            if (nodes.length > 0) {
                setSelected({
                    selectedType: 'node',
                    selected: nodes[0],
                });
            } else if (edges.length > 0 && !showFullGraph) {
                setSelected({
                    selectedType: 'edge',
                    selected: edges[0],
                });
            } else {
                setSelected(undefined);
            }
        },
        [showFullGraph]
    );

    useOnSelectionChange({
        onChange,
    });

    if (!selected) return null;

    if (selected.selectedType === 'node') {
        const selectedNode = selected.selected as Node<IProvenanceFlowchartNodeData>;
        if (selectedNode.type === EProvenanceFlowchartType.DATASET) {
            return <DatasetModalProvenanceDetailBoxDataset node={selectedNode.data.node as IProvDatasetNode} />;
        } else if (selectedNode.type === EProvenanceFlowchartType.STORAGE) {
            const typedNode = selectedNode.data.node as IProvDatasetNode;
            return (
                <Box className="detail-box" borderColor="gray.700">
                    <Heading mb="4px" size="sm" color="gray.700">
                        Storage
                    </Heading>
                    <Heading size="xs">{typedNode.storage || ''}</Heading>
                    {typedNode.storageLocation && <Text fontSize="small">{typedNode.storageLocation}</Text>}
                </Box>
            );
        } else if (selectedNode.type === EProvenanceFlowchartType.OUTPUT) {
            return <DatasetModalProvenanceDetailBoxOutput node={selectedNode.data.node as IProvOutputNode} />;
        } else if (selectedNode.type === EProvenanceFlowchartType.USER) {
            return <DatasetModalProvenanceDetailBoxUser node={selectedNode.data.node as IProvTaskNode} />;
        } else if (selectedNode.type === EProvenanceFlowchartType.TASK) {
            return <DatasetModalProvenanceDetailBoxTask node={selectedNode.data.node as IProvTaskNode} />;
        }
    } else {
        const selectedEdge = selected.selected as Edge<IProv['edges'][0]>;
        return <DatasetModalProvenanceDetailBoxEdge edge={selectedEdge.data} />;
    }
}

export default DatasetModalProvenanceDetailBox;
