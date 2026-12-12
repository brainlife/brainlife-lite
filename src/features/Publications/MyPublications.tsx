import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import PageSectionList from '@/components/Layout/PageSectionList';
import { useAuth } from '@/contexts/AuthContext';
import PublicationFilters from '@/features/Publications/components/PublicationFilters';
import PublicationListItem from '@/features/Publications/components/PublicationListItem';
import PublicationsSkeleton from '@/features/Publications/components/PublicationsSkeleton';
import useSearchPublications from '@/features/Publications/hooks/useSearchPublications';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { Alert, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NewPublicationModal from './components/NewPublicationModal';

function MyPublications() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isNewPublicationModalOpen, setIsNewPublicationModalOpen] = useState(false);
    const userId = auth.payload.sub?.toString();
    const {
        setFilters,
        clearFilters,
        filters,
        filterOptions,
        filteredPublications,
        totalCount,
        isLoading,
        isError,
        isLoadingAuthors,
        isLoadingDatatypes,
        isLoadingApps,
        authorIds,
        projectsMap,
        usersMap,
        appsMap,
    } = useSearchPublications(publicationQueries.byUserId(userId));

    const handleNewPublicationClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a publication' });
            return;
        }
        setIsNewPublicationModalOpen(true);
    }, [auth.payload.sub, enqueueSnackbar]);

    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        handleNewPublicationClick();

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('new');
                return next;
            },
            { replace: true }
        );
    }, [handleNewPublicationClick, searchParams, setSearchParams]);
    const filteredCount = filteredPublications.length;
    const hasNoPublications = !isLoading && totalCount === 0;

    return (
        <>
            <CatalogLayout
                title="My Publications"
                description="Publications you authored, contributed to, or created."
                action={
                    <Button
                        onClick={handleNewPublicationClick}
                        variant="contained"
                        size="medium"
                        startIcon={<Plus size={16} />}
                    >
                        Publication
                    </Button>
                }
                error={
                    isError
                        ? 'There was an error loading publications. Please refresh the page or try again later.'
                        : undefined
                }
                empty={!isError && hasNoPublications ? 'You do not have any publications yet.' : undefined}
                filters={
                    <PublicationFilters
                        filters={filters}
                        filterOptions={filterOptions}
                        authorIds={authorIds}
                        isLoadingAuthors={isLoadingAuthors}
                        isLoadingDatatypes={isLoadingDatatypes}
                        isLoadingApps={isLoadingApps}
                        onFiltersChange={setFilters}
                        onClearFilters={clearFilters}
                    />
                }
                countLabel={formatResultCount(filteredCount, totalCount, 'publication')}
            >
                {isLoading && <PublicationsSkeleton />}
                {!isLoading && filteredCount === 0 && (
                    <Alert severity="info">No publications match your search. Try adjusting your filters.</Alert>
                )}
                {!isLoading && filteredCount > 0 && (
                    <PageSectionList>
                        {filteredPublications.map((publication) => (
                            <PublicationListItem
                                key={publication._id}
                                publication={publication}
                                projectsMap={projectsMap}
                                usersMap={usersMap}
                                appsMap={appsMap}
                                isLoadingAuthors={isLoadingAuthors}
                            />
                        ))}
                    </PageSectionList>
                )}
            </CatalogLayout>
            <NewPublicationModal
                isOpen={isNewPublicationModalOpen}
                onClose={() => setIsNewPublicationModalOpen(false)}
            />
        </>
    );
}

export default MyPublications;
