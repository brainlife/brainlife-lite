import { IDataset } from '@/models/Dataset.model';
import DatasetProvenanceGraph from '../DatasetProvenanceGraph/DatasetProvenanceGraph';
import { ReactFlowProvider } from 'reactflow';

function DatasetModalProvenance({ dataset }: { dataset: IDataset | undefined }) {
    return (
        <ReactFlowProvider>
            <DatasetProvenanceGraph dataset={dataset} />
        </ReactFlowProvider>
    );
}

export default DatasetModalProvenance;
