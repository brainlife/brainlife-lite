import { useAuth } from '@/app/AuthContext';
import DatasetModal from '@/composites/DatasetModal/DatasetModal';
import {
    ProjectDataNavigationProvider,
    useProjectDataNavigation,
} from '@/features/ProjectData/contexts/ProjectDataNavigationContext';
import S3ProjectDataViewSwitch from '@/domains/project/S3ProjectDataViewSwitch';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { projectQueries } from '@/domains/project/projectQueries';
import DataTableActionAddToProcessDialog from '@/domains/instance/DataTableActionAddToProcessDialog';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import AddProjectDataButton from './components/AddProjectDataButton';
import DataTable from '@/composites/DataTable/DataTable';
import DataTableHeaderActions from './components/DataTableHeaderActions';
import { type DataTableRow } from '@/composites/DataTable/useDataTableState';

const noopSelectItems = () => {};

function renderHeaderActions(selection: Parameters<typeof DataTableHeaderActions>[0]) {
    return <DataTableHeaderActions {...selection} />;
}

function ProjectDataContent() {
    const { projectId } = useParams<{ projectId: string }>();
    const { filters, updateFilter, clearFilters, selectedDatasetId, closeDataset, openDataset } =
        useProjectDataNavigation();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { auth, refreshJwt } = useAuth();
    const { canEdit } = useProjectPrivileges(projectId, auth.payload.sub?.toString());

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
                userId={auth.payload.sub?.toString()}
                token={auth.jwt}
                refreshJwt={refreshJwt}
            />
            <DataTable
                filters={filters}
                updateFilter={updateFilter}
                clearFilters={clearFilters}
                onSelectItems={noopSelectItems}
                headerActions={renderHeaderActions}
                addDataAction={canEdit ? <AddProjectDataButton /> : undefined}
                AddToProcessDialog={DataTableActionAddToProcessDialog}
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
