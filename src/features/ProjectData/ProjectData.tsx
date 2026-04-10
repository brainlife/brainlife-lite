import { datasetQueries } from '@/hooks/datasetQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useMemo } from 'react';
import InitialPrompt from './components/InitialPrompt';
import DataTable from './components/DataTable';
import ExternalDatasetS3Browser from './components/ExternalDatasetS3Browser';
import DandiDatasetBrowser from './components/DandiDatasetBrowser';
import { externalDatasetsManager } from '@/utils/externalDatasets';

const noopSelectItems = () => {};

function ProjectData() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useQuery(datasetQueries.project.id(projectId, undefined));
    const { data: project, isLoading: isProjectLoading } = useQuery(projectQueries.detail(projectId));

    // Check if this project has BossDB or DANDI datasets that should be displayed with S3 browser
    const s3DatasetInfo = useMemo(() => {
        if (!project) return null;

        // Check for external datasets stored locally (since backend doesn't support them yet)
        const storedDatasets = externalDatasetsManager.getProjectDatasets(project._id);

        // Use stored datasets if available, otherwise fall back to project.datasets (future backend support)
        const projectDatasets = storedDatasets || project.datasets;

        if (projectDatasets && projectDatasets.length > 0) {
            // Find the first BossDB or DANDI dataset
            const bossdbDataset = projectDatasets.find((d) => d.type === 'bossdb');
            const dandiDataset = projectDatasets.find((d) => d.type === 'dandi');

            if (bossdbDataset) {
                return {
                    type: 'bossdb' as const,
                    datasetId: bossdbDataset.id,
                    datasetName: bossdbDataset.metadata.name || 'BossDB Dataset',
                    rootPrefix: bossdbDataset.id, // Use the dataset ID as the root prefix (may be empty for bucket root)
                };
            }

            if (dandiDataset) {
                // Extract the dandiset identifier from the id (format: "dandisets/{identifier}/")
                const idMatch = dandiDataset.id.match(/^dandisets\/(\d+)\//);
                const dandisetIdentifier = dandiDataset.metadata.originalId || (idMatch ? idMatch[1] : '');
                const dandiVersion = dandiDataset.metadata.dandiVersion || 'draft';

                return {
                    type: 'dandi' as const,
                    datasetId: dandiDataset.id,
                    datasetName: dandiDataset.metadata.name || 'DANDI Dataset',
                    rootPrefix: dandiDataset.id,
                    dandisetIdentifier,
                    dandiVersion,
                };
            }
        }

        return null;
    }, [project]);

    if (isLoading || isProjectLoading) {
        return (
            <Skeleton
                height="calc(100vh - 14rem)"
                width="100%"
                sx={{ textTransform: 'none', transformOrigin: '0 0', transform: 'none', marginTop: '2rem' }}
            />
        );
    }

    // If project has S3 datasets (BossDB/DANDI), show the appropriate browser
    if (s3DatasetInfo) {
        if (s3DatasetInfo.type === 'dandi' && s3DatasetInfo.dandisetIdentifier) {
            return (
                <DandiDatasetBrowser
                    dandisetId={s3DatasetInfo.dandisetIdentifier}
                    dandiVersion={s3DatasetInfo.dandiVersion}
                    datasetName={s3DatasetInfo.datasetName}
                />
            );
        }

        return (
            <ExternalDatasetS3Browser
                rootPrefix={s3DatasetInfo.rootPrefix}
                datasetType={s3DatasetInfo.type}
                datasetName={s3DatasetInfo.datasetName}
            />
        );
    }

    // Regular brainlife datasets
    if (data?.datasets.length === 0) {
        return <InitialPrompt />;
    }

    return (
        <Box>
            <DataTable onSelectItems={noopSelectItems} showHeaderActions />
        </Box>
    );
}

export default ProjectData;
