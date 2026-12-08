import DatasetModal from '@/components/DatasetModal/DatasetModal';
import { ProjectDataNavigationProvider } from '@/features/ProjectData/contexts/ProjectDataNavigationContext';
import { useProjectDataNavigation } from '@/features/ProjectData/contexts/useProjectDataNavigation';
import S3ProjectDataViewSwitch from '@/features/ProjectDataS3/components/S3ProjectDataViewSwitch';
import { projectQueries } from '@/hooks/projectQueries';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import DataTable from './components/DataTable';
import { type DataTableRow } from './hooks/useDataTableState';

const noopSelectItems = () => {};

function ProjectDataContent() {
    const { projectId } = useParams<{ projectId: string }>();
    const { filters, updateFilter, clearFilters, selectedDatasetId, closeDataset, openDataset } =
        useProjectDataNavigation();
    const { data: project } = useQuery(projectQueries.detail(projectId));

    const handleRowClick = useCallback(
        (row: DataTableRow) => {
            if (row._id) openDataset(row._id);
        },
        [openDataset]
    );

    return (
        <Box>
            <S3ProjectDataViewSwitch project={project} />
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
