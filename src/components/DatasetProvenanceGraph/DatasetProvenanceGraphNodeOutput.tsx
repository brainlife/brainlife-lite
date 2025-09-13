import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Box, Typography } from '@mui/material';
import { Handle, NodeProps, Position } from 'reactflow';
import Datatype from '../Datatype';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';
import './DatasetProvenanceGraphNode.styles.css';

function DatasetProvenanceGraphNodeOutput({ data, id }: NodeProps<IProvenanceFlowchartNodeData>) {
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
            <>
                <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                    <Datatype
                        size="md"
                        useShortName
                        name={datatypeName || ''}
                        datatypeTags={datatypeTags}
                        displayMode="single-line-ellipses"
                        annotations={[]}
                    />
                </Box>
                <Handle type="target" id={`${id}-target`} position={Position.Left} />
                <Box
                    className="node"
                    sx={{ width: `${NODE_SIZE}px`, height: `${NODE_SIZE}px`, backgroundColor: 'gray' }}
                >
                    <Typography variant="caption" color="white">
                        THIS DATASET
                    </Typography>
                </Box>
                <Handle type="source" id={`${id}-source`} position={Position.Right} />
            </>
        );
    }

    return (
        <>
            <Box className="node-title-container" sx={{ bottom: `${NODE_SIZE + 10}px` }}>
                <Datatype
                    size="lg"
                    useShortName
                    name={datatypeName || ''}
                    datatypeTags={datatypeTags}
                    displayMode="single-line-all"
                    annotations={[]}
                />
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box
                className="node"
                sx={{ width: `${NODE_SIZE}px`, height: `${NODE_SIZE}px`, backgroundColor: 'lightgray' }}
            >
                <Typography variant="caption" color="black">
                    OUTPUT
                </Typography>
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeOutput;
