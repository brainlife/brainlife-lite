import { IProvDatasetNode } from '@/domains/dataset/useGetDatasetProvenance';
import { Typography } from '@mui/material';
import { NodeProps } from 'reactflow';
import Datatype from '@/domains/datatype/Datatype';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';
import { lineClampSx } from '@/ui/sx.helpers';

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
                    fullWidth={false}
                    size="md"
                    useShortName
                    name={nodeData.datatype?.name || ''}
                    datatypeTags={datatypeTags}
                />
            }
        >
            <Typography variant="caption" sx={{ color: 'black' }}>
                DATASET
            </Typography>
            <Typography sx={{ wordBreak: 'break-word', color: 'black', ...lineClampSx(4) }} variant="body2">
                {storageMethod === 'copy' && `(copy)`}
            </Typography>
        </DatasetProvenanceGraphNodeFrame>
    );
}

export default DatasetProvenanceGraphNodeDataset;
