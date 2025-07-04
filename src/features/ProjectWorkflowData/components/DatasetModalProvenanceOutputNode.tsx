import DatatypeChakra from '@/components/DatatypeChakra';
import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position } from 'reactflow';
import { MAX_NUM_OF_LINES, NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import './DatasetModalProvenanceNode.styles.css';

function DatasetModalProvenanceOutputtNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvOutputNode;
    const { data: selectedData, type: selectedType } = data.selected;

    const datatypeTags = nodeData.datatypeTags || [];
    const datatypeName = nodeData.datatype?.name || '';

    let currentDatasetIsThisOutput = false;
    if (selectedType === EProvenanceFlowchartSelected.DATASET) {
        // The dataset keeps provenance of what task it was created by so grab it here
        const datasetTaskId = (selectedData as IDataset)?.prov?.task_id || (selectedData as IDataset)?.prov?.task?._id;
        const datasetOutputId = (selectedData as IDataset)?.prov?.output_id;
        if ((nodeData?._taskId || null) === datasetTaskId && nodeData.outputId === datasetOutputId) {
            currentDatasetIsThisOutput = true;
        }
    }

    if (currentDatasetIsThisOutput) {
        return (
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
                <Box className="node-container" bgColor="gray.500">
                    <Heading
                        fontSize="5rem"
                        fontWeight="bold"
                        color="white"
                        bgColor="gray.500 !important"
                        noOfLines={MAX_NUM_OF_LINES}
                        wordBreak="break-word"
                    >
                        This Dataset
                    </Heading>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </Box>
        );
    } else {
        return (
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
                <Box className="node-container">
                    <DatatypeChakra
                        size="xxxl"
                        name={datatypeName}
                        datatypeTags={datatypeTags}
                        supportsJupyterNotebook={false}
                        noOfLines={3}
                        showMoreButtonTextProps={{ lineHeight: '100px', fontSize: '70px' }}
                        useShortName={true}
                    />
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </Box>
        );
    }
}

export default DatasetModalProvenanceOutputtNode;
