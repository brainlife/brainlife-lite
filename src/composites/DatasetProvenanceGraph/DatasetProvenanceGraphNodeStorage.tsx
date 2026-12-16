import { IProvDatasetNode } from '@/domains/dataset/useGetDatasetProvenance';
import { Typography } from '@mui/material';
import { NodeProps } from 'reactflow';
import { IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';
import { lineClampSx } from '@/ui/sx.helpers';

function DatasetProvenanceGraphNodeStorage({ data, id, selected }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvDatasetNode;

    return (
        <DatasetProvenanceGraphNodeFrame
            id={id}
            selected={selected}
            bgcolor="gray"
            title={
                <>
                    <Typography variant="body1" sx={{ wordBreak: 'break-word', ...lineClampSx(4) }}>
                        {nodeData.storage || ''}
                    </Typography>
                    <Typography variant="body1" sx={{ wordBreak: 'break-word', ...lineClampSx(4) }}>
                        {nodeData.storageLocation && `${nodeData.storageLocation}`}
                    </Typography>
                </>
            }
        >
            <Typography variant="caption" color="white">
                STORAGE
            </Typography>
        </DatasetProvenanceGraphNodeFrame>
    );
}

export default DatasetProvenanceGraphNodeStorage;
