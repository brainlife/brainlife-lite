import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import NewProjectModal from '@/components/NewProjectModal';
import { Alert, Box, Button } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useSearchMyProjects from '../hooks/useSearchMyProjects';
import ProjectFilters from './ProjectFilters';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsList from './ProjectsList';

function MyProjects() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a project' });
        } else {
            setIsNewProjectModalOpen(true);
        }

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('new');
                return next;
            },
            { replace: true }
        );
    }, [auth.payload.sub, enqueueSnackbar, searchParams, setSearchParams]);
    const {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        projects,
        filteredCount,
        totalCount,
        isLoading,
        isFetching,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        isLoadingResources,
        isLoadingReferencedUsers,
        referencedUserIds,
        hasNoProjects,
    } = useSearchMyProjects();

    return (
        <>
            <CatalogLayout
                title="My Projects"
                description="Search and filter projects you administer, contribute to, or follow as a guest."
                action={
                    <Button
                        onClick={() => setIsNewProjectModalOpen(true)}
                        variant="contained"
                        size="medium"
                        disableElevation
                        startIcon={<Plus size={16} />}
                    >
                        Project
                    </Button>
                }
                error={
                    isError
                        ? 'There was an error loading projects. Please refresh the page or try again later.'
                        : undefined
                }
                empty={!isError && hasNoProjects ? 'You are not part of any projects yet.' : undefined}
                filters={
                    <ProjectFilters
                        filters={filters}
                        filterOptions={filterOptions}
                        isLoadingApps={isLoadingApps}
                        isLoadingDatatypes={isLoadingDatatypes}
                        isLoadingResources={isLoadingResources}
                        isLoadingUsers={isLoadingReferencedUsers}
                        userIds={referencedUserIds}
                        onFiltersChange={setFilters}
                        onClearFilters={clearFilters}
                    />
                }
                countLabel={formatResultCount(filteredCount, totalCount, 'project')}
            >
                {isLoading && <ProjectsLoadingSkeleton />}
                {!isLoading && !isFetching && filteredCount === 0 && (
                    <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
                )}
                {!isLoading && filteredCount > 0 && (
                    <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
                        <ProjectsList projects={projects} />
                    </Box>
                )}
            </CatalogLayout>
            <NewProjectModal isOpen={isNewProjectModalOpen} onClose={() => setIsNewProjectModalOpen(false)} />
        </>
    );
}

export default MyProjects;
