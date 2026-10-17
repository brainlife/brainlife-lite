import Page from '@/components/Layout/Page';
import NewProjectModal from '@/components/NewProjectModal';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useSearchMyProjects from '../hooks/useSearchMyProjects';
import ProjectFilters from './ProjectFilters';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsList from './ProjectsList';
import PageSection from '@/components/Layout/PageSection';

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

    if (isError) {
        return (
            <Page>
                <Alert severity="error">
                    There was an error loading projects. Please refresh the page or try again later.
                </Alert>
            </Page>
        );
    }

    const projectCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} project${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} projects`;

    return (
        <Page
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
        >
            {hasNoProjects ? (
                <Typography color="warning">You are not part of any projects yet.</Typography>
            ) : (
                <Box sx={{ minWidth: 0, width: '100%' }}>
                    <PageSection>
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
                    </PageSection>

                    <Typography variant="body2" color="text.secondary" sx={{ my: 2, whiteSpace: 'nowrap' }}>
                        {projectCountLabel}
                    </Typography>

                    {isLoading && <ProjectsLoadingSkeleton />}

                    {!isLoading && !isFetching && filteredCount === 0 && (
                        <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
                            <ProjectsList projects={projects} />
                        </Box>
                    )}
                </Box>
            )}

            <NewProjectModal isOpen={isNewProjectModalOpen} onClose={() => setIsNewProjectModalOpen(false)} />
        </Page>
    );
}

export default MyProjects;
