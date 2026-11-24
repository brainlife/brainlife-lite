import InputDebounced from '@/components/InputDebounced';
import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import PageSectionList from '@/components/Layout/PageSectionList';
import { useAuth } from '@/contexts/AuthContext';
import ResearchPublicationListItem from '@/features/Publications/components/ResearchPublicationListItem';
import ResearchPublicationsSkeleton from '@/features/Publications/components/ResearchPublicationsSkeleton';
import {
    extractResearchAppIds,
    extractResearchAuthorIds,
    extractResearchProjectIds,
    filterResearchPublications,
} from '@/features/Publications/hooks/useSearchPublications.helpers';
import { EMPTY_RESEARCH_PUBLICATION_FILTERS } from '@/features/Publications/hooks/useSearchPublications';
import { appQueries } from '@/hooks/appQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { publicationQueries } from '@/hooks/publicationQueries';
import { userQueries } from '@/hooks/userQueries';
import { Alert, InputAdornment } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NewPublicationModal from './components/NewPublicationModal';

function MyPublications() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isNewPublicationModalOpen, setIsNewPublicationModalOpen] = useState(false);
    const [titleSearch, setTitleSearch] = useState('');
    const userId = auth.payload.sub?.toString();
    const { data, isLoading, isError } = useQuery(publicationQueries.byUserId(userId));

    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a publication' });
        } else {
            setIsNewPublicationModalOpen(true);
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
    const publications = useMemo(() => (data?.pubs ?? []).filter((publication) => !publication.removed), [data?.pubs]);
    const authorIds = useMemo(() => extractResearchAuthorIds(publications), [publications]);
    const { data: authorProfilesData, isLoading: isLoadingAuthors } = useQuery(userQueries.byIds.ids(authorIds, false));
    const usersMap = useMemo(
        () =>
            new Map(
                (authorProfilesData?.profiles ?? [])
                    .filter((profile) => profile.sub != null)
                    .map((profile) => [profile.sub!.toString(), profile])
            ),
        [authorProfilesData?.profiles]
    );
    const appIds = useMemo(() => extractResearchAppIds(publications), [publications]);
    const { data: appsData } = useQuery(appQueries.byIds.ids(appIds, false));
    const appsMap = useMemo(
        () => new Map((appsData?.apps ?? []).filter((app) => app._id).map((app) => [app._id!, app])),
        [appsData?.apps]
    );
    const projectIds = useMemo(() => extractResearchProjectIds(publications), [publications]);
    const { data: projects = [] } = useQuery(projectQueries.byIds.ids(projectIds));
    const projectsMap = useMemo(
        () => new Map(projects.filter((project) => project._id).map((project) => [project._id!, project])),
        [projects]
    );
    const publicationCount = publications.length;
    const hasNoPublications = !isLoading && publicationCount === 0;
    const visiblePublications = useMemo(
        () => filterResearchPublications(publications, { ...EMPTY_RESEARCH_PUBLICATION_FILTERS, titleSearch }),
        [publications, titleSearch]
    );

    return (
        <>
            <CatalogLayout
                title="My Publications"
                description="Publications you authored, contributed to, or created."
                error={
                    isError
                        ? 'There was an error loading publications. Please refresh the page or try again later.'
                        : undefined
                }
                empty={!isError && hasNoPublications ? 'You do not have any publications yet.' : undefined}
                filters={
                    <InputDebounced
                        fullWidth
                        size="small"
                        debounceMs={250}
                        value={titleSearch}
                        onDebouncedChange={setTitleSearch}
                        placeholder="Search by title or description..."
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search size={16} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                }
                countLabel={formatResultCount(visiblePublications.length, publicationCount, 'publication')}
            >
                {isLoading && <ResearchPublicationsSkeleton />}
                {!isLoading && publicationCount > 0 && visiblePublications.length === 0 && (
                    <Alert severity="info">No publications match your search.</Alert>
                )}
                {!isLoading && publicationCount > 0 && (
                    <PageSectionList>
                        {visiblePublications.map((publication) => (
                            <ResearchPublicationListItem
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
