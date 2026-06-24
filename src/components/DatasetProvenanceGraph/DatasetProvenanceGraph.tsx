import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import { EProvenanceFlowchartSelected } from './DatasetProvenanceGraph.types';
import ProvenanceGraphView from './ProvenanceGraphView';
import { ReactFlowProvider } from 'reactflow';

function DatasetProvenanceGraph({ dataset }: { dataset: IDataset | null | undefined }) {
    const { isLoading, data } = useGetDatasetProvenance(dataset?._id);

    return (
        <ReactFlowProvider>
            <ProvenanceGraphView
                prov={data}
                selectedItem={dataset}
                selectedType={EProvenanceFlowchartSelected.DATASET}
                isLoading={isLoading}
                emptyMessage="No provenance for this dataset"
            />
        </ReactFlowProvider>
    );
}

export default DatasetProvenanceGraph;
