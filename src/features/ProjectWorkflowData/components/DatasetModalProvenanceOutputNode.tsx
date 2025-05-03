import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position, useReactFlow } from 'reactflow';
import { NODE_HEIGHT, NODE_WIDTH } from './DatasetModalProvenance.helpers';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetModalProvenance.types';

function DatasetModalProvenanceOutputtNode({ data, id, xPos, yPos }: NodeProps<IProvenanceFlowchartNodeData>) {
    const { setCenter } = useReactFlow();

    const nodeData = data.node as IProvOutputNode;
    const { data: selectedData, type: selectedType } = data.selected;

    let nodeLabel = '';
    let datatypeTags: string[] = [];
    let currentDatsetIsThisOutput = false;

    if (selectedType === EProvenanceFlowchartSelected.DATASET) {
        // The dataset keeps provenance of what task it was created by
        const datasetTaskId = (selectedData as IDataset)?.prov?.task_id || (selectedData as IDataset)?.prov?.task?._id;
        const datasetOutputId = (selectedData as IDataset)?.prov?.output_id;
        if ((nodeData?._taskId || null) === datasetTaskId && nodeData.outputId === datasetOutputId) {
            nodeLabel = 'This Dataset';
            currentDatsetIsThisOutput = true;
        } else {
            nodeLabel = `${nodeData.outputId} ${nodeData.datatype?.name || ''}`;
            datatypeTags = nodeData.datatypeTags || [];
        }
    }
    const shortName = formatDatatypeToShortName(nodeLabel);

    // useMemo(() => {
    //     if (currentDatsetIsThisOutput) {
    //         setCenter(xPos - 100, yPos - 50, { zoom: 0.8, duration: 1000 });
    //     }
    // }, [currentDatsetIsThisOutput, setCenter, xPos, yPos]);

    return (
        <>
            <Box width={NODE_WIDTH} height={NODE_HEIGHT} display="flex" alignItems="center" justifyContent="center">
                <Box
                    w="750px"
                    maxW="750px"
                    position="absolute"
                    left={-100}
                    display="flex"
                    justifyContent="center"
                    flexDirection="column"
                    alignItems="center"
                    textAlign="center"
                    wordBreak="break-word"
                >
                    <Heading fontSize="7rem" color={currentDatsetIsThisOutput ? 'primary' : 'orange'}>
                        {shortName || ''} Output
                    </Heading>
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Top} />
                <Handle type="source" id={`${id}-source`} position={Position.Bottom} />
            </Box>
        </>
    );

    // return (
    //     <Box sx={{ width: NODE_WIDTH, height: NODE_HEIGHT, backgroundColor: 'red' }}>
    //         <Handle type="target" id={`${id}-target`} position={Position.Top} />
    //         <Text>{nodeLabel}</Text>
    //         <Text>
    //             OUTPUT (ID: {id} - {(selectedData as IDataset)?.prov?.output_id})
    //         </Text>
    //         <Handle type="source" id={`${id}-source`} position={Position.Bottom} />
    //     </Box>
    // );
}

export default DatasetModalProvenanceOutputtNode;
