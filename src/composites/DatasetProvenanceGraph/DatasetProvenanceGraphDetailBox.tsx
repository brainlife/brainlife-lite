import { IProv, IProvDatasetNode, IProvOutputNode, IProvTaskNode } from '@/domains/dataset/useGetDatasetProvenance';
import { Box, Typography } from '@mui/material';
import { useCallback, useState } from 'react';
import { Edge, Node, useOnSelectionChange } from 'reactflow';
import { EProvenanceFlowchartType, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphDetailBoxDataset from './DatasetProvenanceGraphDetailBoxDataset';
import DatasetProvenanceGraphDetailBoxEdge from './DatasetProvenanceGraphDetailBoxEdge';
import DatasetProvenanceGraphDetailBoxFrame from './DatasetProvenanceGraphDetailBoxFrame';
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
                <DatasetProvenanceGraphDetailBoxFrame>
                    <Box display="flex" sx={{ marginBottom: '0.3rem' }}>
                        <Typography
                            variant="body2"
                            sx={{
                                fontSize: '12px',
                                backgroundColor: 'gray',
                                borderRadius: '4px',
                                padding: '0.2rem 0.4rem',
                                color: 'white',
                            }}
                            color="gray"
                        >
                            Storage
                        </Typography>
                    </Box>
                    <Box>
                        <Typography variant="body1">{typedNode.storage}</Typography>
                        <Typography variant="body2" color="gray" sx={{ fontSize: '12px', marginTop: '0.3rem' }}>
                            {typedNode.storageLocation || ''}
                        </Typography>
                    </Box>

                    {/* <Typography variant="h6">Storage</Typography>
                    <Typography variant="body2">
                        {typedNode.storage || ''}

                        {typedNode.storageLocation && (
                            <span style={{ color: 'gray', marginLeft: '8px' }}>{typedNode.storageLocation}</span>
                        )}
                    </Typography> */}
                </DatasetProvenanceGraphDetailBoxFrame>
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

/**
 *         <DatasetProvenanceGraphDetailBoxFrame>
            <Box display="flex">
                <Typography variant="body2" sx={{ fontSize: '12px' }} color="gray">
                    Dataset
                    {node.storage === 'copy' && ` (copy)`}
                </Typography>
                {dataset.size && (
                    <Typography variant="body2" sx={{ fontSize: '12px' }} color="gray">
                        {prettyBytes(dataset?.size || 0)}
                    </Typography>
                )}
            </Box>
            <Box>
                <Datatype
                    size="lg"
                    displayMode="multi-line"
                    name={node.datatype?.name || ''}
                    useShortName={false}
                    datatypeTags={node.datatypeTags || []}
                    annotations={node.tags || []}
                    supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                    supportsValidation={!!datatype?.validator}
                />
                <Typography variant="body2" color="gray" sx={{ fontSize: '12px' }}>
                    {datatype?.desc || ''}
                </Typography>
            </Box>
            <TableContainer>
                <Table size="small" sx={{ fontSize: '12px' }}>
                    <TableRow>
                        <TableCell sx={{ fontSize: 'inherit' }}>Project</TableCell>
                        <TableCell sx={{ fontSize: 'inherit' }}>{node.project?.name}</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell sx={{ fontSize: 'inherit' }}>Subject</TableCell>
                        <TableCell sx={{ fontSize: 'inherit' }}>{node?.meta?.subject}</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell sx={{ fontSize: 'inherit' }}>Session</TableCell>
                        <TableCell sx={{ fontSize: 'inherit', color: node.meta?.session ? 'inherit' : 'warning.main' }}>
                            {node.meta?.session || 'no session'}
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell sx={{ fontSize: 'inherit' }}>Run</TableCell>
                        <TableCell sx={{ fontSize: 'inherit', color: node.meta?.session ? 'inherit' : 'warning.main' }}>
                            {node.meta?.run || 'no run'}
                        </TableCell>
                    </TableRow>
                </Table>
            </TableContainer>
        </Box>
    );
 */
