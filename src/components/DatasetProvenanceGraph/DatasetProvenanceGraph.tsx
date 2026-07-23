import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDatasetDetail } from '@/hooks/datasetQueries';
import { EProvenanceFlowchartSelected } from './DatasetProvenanceGraph.types';
import ProvenanceGraphView from './ProvenanceGraphView';
import { ReactFlowProvider } from 'reactflow';

function DatasetProvenanceGraph({ dataset }: { dataset: IDatasetDetail | null | undefined }) {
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
