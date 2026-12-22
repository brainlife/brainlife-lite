import useGetDatasetProvenance from '@/domains/dataset/useGetDatasetProvenance';
import { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { EProvenanceFlowchartSelected } from './DatasetProvenanceGraph.types';
import ProvenanceGraphView from './ProvenanceGraphView';
import { ReactFlowProvider } from 'reactflow';
import { Alert, Box, Link, Typography } from '@mui/material';
import dandiLogo from '@/assets/dandi.png';
import bossdbLogo from '@/assets/bossdb.png';
import emberLogo from '@/assets/ember.png';

const VIRTUAL_DATASET_PROVIDERS = new Map([
    ['dandi', { logo: dandiLogo, label: 'DANDI' }],
    ['ember', { logo: emberLogo, label: 'EMBER' }],
    ['bossdb', { logo: bossdbLogo, label: 'BossDB' }],
]);

function InternalDatasetProvenanceGraph({ dataset }: { dataset: IDatasetDetail }) {
    const { isLoading, data } = useGetDatasetProvenance(dataset._id);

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

function DatasetProvenanceGraph({ dataset }: { dataset: IDatasetDetail | null | undefined }) {
    const provider = VIRTUAL_DATASET_PROVIDERS.get(dataset?.storage_config?.provider || '');
    if (!dataset || !provider) {
        return dataset ? <InternalDatasetProvenanceGraph dataset={dataset} /> : null;
    }

    const locator = dataset.storage_config?.locator as Record<string, string> | undefined;
    const access = dataset.storage_config?.access as { url?: string; cloudpath?: string } | undefined;
    const { logo, label } = provider;

    return (
        <Box sx={{ p: 2 }}>
            <Alert severity="info" icon={<Box component="img" src={logo} alt={label} sx={{ width: 22 }} />}>
                This virtual dataset references data in {label}. It has no brainlife.io producing or archive task
                because the data remains in provider storage.
            </Alert>
            <Box sx={{ mt: 2, display: 'grid', gridTemplateColumns: '140px 1fr', gap: 1 }}>
                {Object.entries(locator || {}).map(([key, value]) => (
                    <Box key={key} sx={{ display: 'contents' }}>
                        <Typography variant="body2" color="text.secondary">
                            {key.replace(/_/g, ' ')}
                        </Typography>
                        <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                            {value}
                        </Typography>
                    </Box>
                ))}
                <Typography variant="body2" color="text.secondary">
                    Remote access
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                    {access?.url?.startsWith('https://') ? (
                        <Link href={access.url} target="_blank" rel="noreferrer">
                            Open provider asset
                        </Link>
                    ) : (
                        access?.url || access?.cloudpath || '—'
                    )}
                </Typography>
            </Box>
        </Box>
    );
}

export default DatasetProvenanceGraph;
