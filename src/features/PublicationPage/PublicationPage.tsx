import pageStyles from '@/ui/Layout/Page.styles';
import { projectQueries } from '@/domains/project/projectQueries';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import PublicationPageBasic from '@/features/PublicationPage/components/PublicationPageBasic';
import PublicationPagePub2 from '@features/PublicationPage/Pub2/components/PublicationPagePub2';
import PublicationPageSkeleton from '@features/PublicationPage/components/PublicationPageSkeleton';
import { Alert, Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getId } from '@/lib/mongoId';

function PublicationPage() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const {
        data: publication,
        isLoading: getPublicationIsLoading,
        isError: getPublicationIsError,
    } = useQuery(publicationQueries.detail(publicationId));
    const publicationProjectId = useMemo(() => {
        if (!publication?.project) return undefined;
        return getId(publication.project);
    }, [publication?.project]);

    useEffect(() => {
        const isGlobalPubRoute = pathname.startsWith('/publications/') || pathname.startsWith('/pubs/');
        if (!isGlobalPubRoute || !publication?._id || !publicationId) return;

        const canonicalId = publication.slug || publication.doi || publication._id;
        if (!canonicalId) return;

        const encodedCanonical = encodeURIComponent(canonicalId);
        const shouldCanonicalize = pathname.startsWith('/pubs/') || publicationId !== canonicalId;

        if (!shouldCanonicalize) return;

        navigate(`/publications/${encodedCanonical}`, { replace: true });
    }, [navigate, pathname, publication?._id, publication?.doi, publication?.slug, publicationId]);

    const {
        data: project,
        isLoading: getProjectIsLoading,
        isError: getProjectIsError,
    } = useQuery(projectQueries.detail(publicationProjectId));

    if (getProjectIsLoading || getPublicationIsLoading) {
        return <PublicationPageSkeleton />;
    }

    if ((!!publicationProjectId && getProjectIsError) || getPublicationIsError) {
        return (
            <Box margin={pageStyles.margin} padding={pageStyles.padding}>
                <Alert severity="error">There was an error loading the publication, please try again.</Alert>
            </Box>
        );
    }

    const isPub2Style = !!(
        resolveBannerImageUrl(publication?.bannerImage) ||
        publication?.slug ||
        (publication?.groups || []).some((group) => !group.removed)
    );

    if (isPub2Style) {
        return (
            <PublicationPagePub2
                publication={publication}
                project={project}
                publicationId={publicationId}
                resolvedProjectId={publicationProjectId}
            />
        );
    }

    return (
        <PublicationPageBasic
            publication={publication}
            publicationId={publicationId}
            resolvedProjectId={publicationProjectId}
        />
    );
}

export default PublicationPage;
