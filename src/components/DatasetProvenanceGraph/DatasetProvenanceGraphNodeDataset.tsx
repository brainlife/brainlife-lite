import { IProvDatasetNode } from '@/domains/dataset/useGetDatasetProvenance';
import { Typography } from '@mui/material';
import { NodeProps } from 'reactflow';
import Datatype from '@/domains/datatype/Datatype';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';

function DatasetProvenanceGraphNodeDataset({ data, id, selected }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;
    const datatypeTags = nodeData.datatypeTags || [];
    const storageMethod = nodeData.storage || '';

    return (
        <DatasetProvenanceGraphNodeFrame
            id={id}
            selected={selected}
            bgcolor="lightgray"
            title={
                <Datatype
                    size="md"
                    useShortName
                    name={nodeData.datatype?.name || ''}
                    datatypeTags={datatypeTags}
                    displayMode="single-line-ellipses"
                    annotations={[]}
                />
            }
        >
            <Typography variant="caption" sx={{ color: 'black' }}>
                DATASET
            </Typography>
            <Typography sx={{ wordBreak: 'break-word', color: 'black' }} variant="body2" className="line-clamp-4">
                {storageMethod === 'copy' && `(copy)`}
            </Typography>
        </DatasetProvenanceGraphNodeFrame>
    );
}

export default DatasetProvenanceGraphNodeDataset;
