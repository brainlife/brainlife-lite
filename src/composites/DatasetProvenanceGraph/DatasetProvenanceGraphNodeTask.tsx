import { IProvTaskNode } from '@/domains/dataset/useGetDatasetProvenance';
import { IApp } from '@/domains/app/App.model';
import { Typography } from '@mui/material';
import { NodeProps } from 'reactflow';
import { EProvenanceFlowchartSelected, IProvenanceFlowchartNodeData } from './DatasetProvenanceGraph.types';
import { toUserFriendlyServiceName } from './DatasetProvenanceGraph.utils';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';
import { lineClampSx } from '@/ui/sx.helpers';

function DatasetProvenanceGraphNodeTask({ data, id, selected }: NodeProps<IProvenanceFlowchartNodeData>) {
    const nodeData = data.node as IProvTaskNode;
    const { data: selectedData, type: selectedType } = data.selected;
    let nodeLabel = '';
    if (selectedType === EProvenanceFlowchartSelected.APP && (selectedData as IApp)._id === nodeData.appId) {
        nodeLabel = 'This App';
    } else if (selectedType === EProvenanceFlowchartSelected.TASK && (selectedData as IApp)._id === nodeData.taskId) {
        nodeLabel = 'This Task';
    } else if (nodeData.service === 'brainlife/app-noop' || nodeData.service === 'soichih/sca-service-noop') {
        nodeLabel = 'Uploader';
    } else {
        nodeLabel = toUserFriendlyServiceName(nodeData.service || '');
    }

    return (
        <DatasetProvenanceGraphNodeFrame
            id={id}
            selected={selected}
            bgcolor="info.main"
            title={
                <Typography variant="body1" sx={{ wordBreak: 'break-word', ...lineClampSx(4) }}>
                    {nodeLabel || ''}
                </Typography>
            }
        >
            <Typography variant="caption" color="white">
                TASK
            </Typography>
        </DatasetProvenanceGraphNodeFrame>
    );
}

export default DatasetProvenanceGraphNodeTask;
