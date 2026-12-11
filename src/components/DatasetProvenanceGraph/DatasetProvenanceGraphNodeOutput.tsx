import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { Typography } from '@mui/material';
import { NodeProps } from 'reactflow';
import Datatype from '../Datatype';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';

function DatasetProvenanceGraphNodeOutput({ data, id, selected }: NodeProps<IProvenanceFlowchartNodeData>) {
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
            <DatasetProvenanceGraphNodeFrame
                id={id}
                selected={selected}
                background="gray"
                title={
                    <Datatype
                        size="md"
                        useShortName
                        name={datatypeName || ''}
                        datatypeTags={datatypeTags}
                        displayMode="single-line-ellipses"
                        annotations={[]}
                    />
                }
            >
                <Typography variant="caption" color="white">
                    THIS DATASET
                </Typography>
            </DatasetProvenanceGraphNodeFrame>
        );
    }

    return (
        <DatasetProvenanceGraphNodeFrame
            id={id}
            selected={selected}
            background="lightgray"
            title={
                <Datatype
                    size="lg"
                    useShortName
                    name={datatypeName || ''}
                    datatypeTags={datatypeTags}
                    displayMode="single-line-all"
                    annotations={[]}
                />
            }
        >
            <Typography variant="caption" color="black">
                OUTPUT
            </Typography>
        </DatasetProvenanceGraphNodeFrame>
    );
}

export default DatasetProvenanceGraphNodeOutput;
