import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position, useReactFlow } from 'reactflow';
import { MAX_NUM_OF_LINES, NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';
import './DatasetModalProvenanceNode.styles.css';

function DatasetModalProvenanceOutputtNode({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
    const { setCenter } = useReactFlow();

    const nodeData = data.node as IProvOutputNode;
    const { data: selectedData, type: selectedType } = data.selected;

    let nodeLabel = '';
    const datatypeTags = nodeData.datatypeTags || [];
    const datatypeName = nodeData.datatype?.name || '';

    let currentDatasetIsThisOutput = false;

    if (selectedType === EProvenanceFlowchartSelected.DATASET) {
        // The dataset keeps provenance of what task it was created by
        const datasetTaskId = (selectedData as IDataset)?.prov?.task_id || (selectedData as IDataset)?.prov?.task?._id;
        const datasetOutputId = (selectedData as IDataset)?.prov?.output_id;
        if ((nodeData?._taskId || null) === datasetTaskId && nodeData.outputId === datasetOutputId) {
            nodeLabel = 'This Dataset';
            currentDatasetIsThisOutput = true;
        } else {
            nodeLabel = `${nodeData.outputId} ${nodeData.datatype?.name || ''}`;
        }
    }
    const shortName = formatDatatypeToShortName(nodeLabel);

    // useMemo(() => {
    //     if (currentDatsetIsThisOutput) {
    //         setCenter(xPos - 100, yPos - 50, { zoom: 0.8, duration: 1000 });
    //     }
    // }, [currentDatsetIsThisOutput, setCenter, xPos, yPos]);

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
                        {shortName || ''} {datatypeTags.length > 0 && `(+${datatypeTags.length})`}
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
                    <Heading
                        fontSize="2rem"
                        color="gray.300"
                        noOfLines={MAX_NUM_OF_LINES}
                        backgroundColor="white"
                        zIndex={999}
                        wordBreak="break-word"
                    >
                        {shortName || ''} {datatypeTags.length > 0 && `(+${datatypeTags.length})`}
                    </Heading>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </Box>
        );
    }
}

export default DatasetModalProvenanceOutputtNode;
