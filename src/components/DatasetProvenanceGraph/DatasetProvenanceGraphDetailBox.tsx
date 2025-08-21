import { IProv, IProvDatasetNode, IProvOutputNode, IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import { Box, Typography } from '@mui/material';
import { useCallback, useState } from 'react';
import { Edge, Node, useOnSelectionChange } from 'reactflow';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import './DatasetProvenanceGraphDetailBox.styles.css';
import DatasetProvenanceGraphDetailBoxDataset from './DatasetProvenanceGraphDetailBoxDataset';
import DatasetProvenanceGraphDetailBoxEdge from './DatasetProvenanceGraphDetailBoxEdge';
import DatasetProvenanceGraphDetailBoxOutput from './DatasetProvenanceGraphDetailBoxOutput';
import DatasetProvenanceGraphDetailBoxTask from './DatasetProvenanceGraphDetailBoxTask';
import DatasetProvenanceGraphDetailBoxUser from './DatasetProvenanceGraphDetailBoxUser';

function DatasetProvenanceGraphDetailBox({ showFullGraph }: { showFullGraph: boolean }) {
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
            return <DatasetProvenanceGraphDetailBoxDataset node={selectedNode.data.node as IProvDatasetNode} />;
        } else if (selectedNode.type === EProvenanceFlowchartType.STORAGE) {
            const typedNode = selectedNode.data.node as IProvDatasetNode;
            return (
                <Box className="detail-box">
                    <Typography variant="h6">Storage</Typography>
                    <Typography variant="body2">
                        {typedNode.storage || ''}

                        {typedNode.storageLocation && (
                            <span style={{ color: 'gray', marginLeft: '8px' }}>{typedNode.storageLocation}</span>
                        )}
                    </Typography>
                </Box>
            );
        } else if (selectedNode.type === EProvenanceFlowchartType.OUTPUT) {
            return <DatasetProvenanceGraphDetailBoxOutput node={selectedNode.data.node as IProvOutputNode} />;
        } else if (selectedNode.type === EProvenanceFlowchartType.USER) {
            return <DatasetProvenanceGraphDetailBoxUser node={selectedNode.data.node as IProvTaskNode} />;
        } else if (selectedNode.type === EProvenanceFlowchartType.TASK) {
            return <DatasetProvenanceGraphDetailBoxTask node={selectedNode.data.node as IProvTaskNode} />;
        }
    } else {
        const selectedEdge = selected.selected as Edge<IProv['edges'][0]>;
        return <DatasetProvenanceGraphDetailBoxEdge edge={selectedEdge.data} />;
    }
}

export default DatasetProvenanceGraphDetailBox;
