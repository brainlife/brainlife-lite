import DatasetModal from '@/components/DatasetModal/DatasetModal';
import {
    ProjectDataNavigationProvider,
    useProjectDataNavigation,
} from '@/features/ProjectData/contexts/ProjectDataNavigationContext';
import { projectQueries } from '@/hooks/projectQueries';
import { externalDatasetsManager } from '@/utils/externalDatasets';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import DandiDatasetBrowser from './components/DandiDatasetBrowser';
import DataTable from './components/DataTable';
import ExternalDatasetS3Browser from './components/ExternalDatasetS3Browser';
import { type DataTableRow } from './hooks/useDataTableState';

const noopSelectItems = () => {};

function ProjectDataContent() {
    const { projectId } = useParams<{ projectId: string }>();
    const { filters, updateFilter, clearFilters, selectedDatasetId, closeDataset, openDataset } =
        useProjectDataNavigation();
    const { data: project } = useQuery(projectQueries.detail(projectId));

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

    const handleRowClick = useCallback(
        (row: DataTableRow) => {
            if (row._id) openDataset(row._id);
        },
        [openDataset]
    );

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

    return (
        <Box>
            <DatasetModal
                open={!!selectedDatasetId}
                datasetId={selectedDatasetId ?? undefined}
                onClose={closeDataset}
            />
            <DataTable
                filters={filters}
                updateFilter={updateFilter}
                clearFilters={clearFilters}
                onSelectItems={noopSelectItems}
                showHeaderActions
                onRowClick={handleRowClick}
            />
        </Box>
    );
}

function ProjectData() {
    return (
        <ProjectDataNavigationProvider>
            <ProjectDataContent />
        </ProjectDataNavigationProvider>
    );
}

export default ProjectData;
