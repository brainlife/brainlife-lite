import useGetDatasetProvenance from '@/hooks/useGetDatasetProvenance';
import { IDatasetDetail } from '@/hooks/datasetQueries';
import { EProvenanceFlowchartSelected } from './DatasetProvenanceGraph.types';
import ProvenanceGraphView from './ProvenanceGraphView';
import { ReactFlowProvider } from 'reactflow';
import { Alert, Box, Link, Typography } from '@mui/material';
import dandiLogo from '@/assets/dandi.png';
import bossdbLogo from '@/assets/bossdb.png';
import emberLogo from '@/assets/ember.png';

function InternalDatasetProvenanceGraph({ dataset }: { dataset: IDatasetDetail }) {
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

function DatasetProvenanceGraph({ dataset }: { dataset: IDatasetDetail | null | undefined }) {
    const isDandi = dataset?.storage === 'external' && dataset.storage_config?.provider === 'dandi';
    const isBossDB = dataset?.storage === 'external' && dataset.storage_config?.provider === 'bossdb';
    const isEmber = dataset?.storage === 'external' && dataset.storage_config?.provider === 'ember';

    if (!dataset || (!isDandi && !isBossDB && !isEmber)) {
        return dataset ? <InternalDatasetProvenanceGraph dataset={dataset} /> : null;
    }

    const locator = dataset.storage_config?.locator as
        | { dandiset?: string; version?: string; asset_id?: string; path?: string }
        | undefined;
    const access = dataset.storage_config?.access as { url?: string } | undefined;

    if (isBossDB) {
        const bossLocator = dataset.storage_config?.locator as
            | { collection?: string; experiment?: string; channel?: string; uri?: string }
            | undefined;
        return (
            <Box sx={{ p: 2 }}>
                <Alert severity="info" icon={<Box component="img" src={bossdbLogo} alt="BossDB" sx={{ width: 22 }} />}>
                    This virtual dataset references a streaming BossDB channel. S3 objects are internal volume chunks,
                    so there is no Brainlife producing or archive task.
                </Alert>
                <Box sx={{ mt: 2, display: 'grid', gridTemplateColumns: '140px 1fr', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Collection
                    </Typography>
                    <Typography variant="body2">{bossLocator?.collection || '—'}</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Experiment
                    </Typography>
                    <Typography variant="body2">{bossLocator?.experiment || '—'}</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Channel
                    </Typography>
                    <Typography variant="body2">{bossLocator?.channel || '—'}</Typography>
                    <Typography variant="body2" color="text.secondary">
                        BossDB URI
                    </Typography>
                    <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                        {bossLocator?.uri || access?.url || '—'}
                    </Typography>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 2 }}>
            <Alert severity="info" icon={<Box component="img" src={isEmber ? emberLogo : dandiLogo} alt={isEmber ? 'EMBER' : 'DANDI'} sx={{ width: 22 }} />}>
                This is a virtual dataset referenced from {isEmber ? 'EMBER' : 'DANDI'}. It has no Brainlife producing or archive task because
                the asset remains in provider storage.
            </Alert>
            <Box sx={{ mt: 2, display: 'grid', gridTemplateColumns: '140px 1fr', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                    {isEmber ? 'EMBER dataset' : 'Dandiset'}
                </Typography>
                <Typography variant="body2">{locator?.dandiset || '—'}</Typography>
                <Typography variant="body2" color="text.secondary">
                    Version
                </Typography>
                <Typography variant="body2">{locator?.version || '—'}</Typography>
                <Typography variant="body2" color="text.secondary">
                    Asset path
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                    {locator?.path || '—'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Asset ID
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                    {locator?.asset_id || '—'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Remote asset
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                    {access?.url ? (
                        <Link href={access.url} target="_blank" rel="noreferrer">
                            Open DANDI asset
                        </Link>
                    ) : (
                        '—'
                    )}
                </Typography>
            </Box>
        </Box>
    );
}

export default DatasetProvenanceGraph;
