import { useAuth } from '@/contexts/AuthContext';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function useSidenavPublicationNavContext(pathname: string): {
    isOnPublicationDetailPage: boolean;
    isPublicationMine: boolean | null;
} {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const publicationId = useMemo(() => {
        const publicationMatch = matchPath({ path: '/publications/:publicationId/*', end: true }, pathname);
        return publicationMatch?.params.publicationId;
    }, [pathname]);
    const { data: publication, isLoading } = useQuery(publicationQueries.detail(publicationId));

    return useMemo(() => {
        if (!publicationId) {
            return { isOnPublicationDetailPage: false, isPublicationMine: null };
        }

        if (isLoading) {
            return { isOnPublicationDetailPage: true, isPublicationMine: null };
        }

        if (!publication || !userId) {
            return { isOnPublicationDetailPage: true, isPublicationMine: false };
        }

        const contactIsUser = (contact: { sub?: number | string }) =>
            contact.sub != null && String(contact.sub) === userId;
        const isPublicationMine =
            (publication.authors ?? []).some(contactIsUser) ||
            (publication.contributors ?? []).some(contactIsUser) ||
            publication.user_id === userId;

        return { isOnPublicationDetailPage: true, isPublicationMine };
    }, [isLoading, publication, publicationId, userId]);
}

export default useSidenavPublicationNavContext;
