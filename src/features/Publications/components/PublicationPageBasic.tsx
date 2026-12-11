import AppRoutesStyles from '@/components/Layout/Page.styles';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import DisplayLicenseInfo from '@/components/DisplayLicenseInfo/DisplayLicenseInfo';
import OverviewLayout from '@/components/Layout/OverviewLayout';
import Page from '@/components/Layout/Page';
import PageSection from '@/components/Layout/PageSection';
import Markdown from '@/components/Markdown/Markdown';
import { useAuth } from '@/contexts/AuthContext';
import PublicationPageHeader from '@/features/Publications/components/PublicationPageHeader';
import PublicationPageSidebar from '@/features/Publications/components/PublicationPageSidebar';
import PublicationPageRelease from '@/features/Publications/components/PublicationPageRelease';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Box, Stack, Typography } from '@mui/material';
import Citation from '@components/Citation';

interface PublicationPageBasicProps {
    publication: IPublicationDetail | null | undefined;
    publicationId?: string;
    resolvedProjectId?: string;
}

function PublicationPageBasic({ publication, publicationId, resolvedProjectId }: PublicationPageBasicProps) {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const releases = publication?.releases ?? [];
    const editPath = resolvedProjectId ? `/publications/${publication?._id || publicationId}/edit` : undefined;
    const isOwner =
        publicationListsUser(publication?.authors, userId) ||
        publicationListsUser(publication?.contributors, userId) ||
        publication?.user_id === userId;
    const publicationsListPath = isOwner ? '/publications?scope=mine' : '/publications?scope=public';

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <PublicationPageHeader
                publication={publication}
                editPath={editPath}
                breadcrumbs={[
                    {
                        name: isOwner ? 'My Publications' : 'Public Publications',
                        path: publicationsListPath,
                    },
                    { name: publication?.name || 'Untitled publication' },
                ]}
            />
            <Page>
                <OverviewLayout
                    main={
                        <>
                            {publication?.readme && (
                                <PageSection title="ReadMe">
                                    <Markdown markdown={publication.readme} />
                                </PageSection>
                            )}

                            <PageSection title="Releases">
                                {releases.length === 0 ? (
                                    <Typography variant="body2" color="warning.main">
                                        No releases available
                                    </Typography>
                                ) : (
                                    releases.map((release) => <PublicationPageRelease key={release._id} {...release} />)
                                )}
                            </PageSection>
                        </>
                    }
                    sidebar={<PublicationPageSidebar publication={publication} projectId={resolvedProjectId} />}
                />
            </Page>
            <Box sx={{ bgcolor: 'background.paper', mt: 'auto' }}>
                <Stack spacing={2} margin={AppRoutesStyles.margin} padding={AppRoutesStyles.padding}>
                    <Box>
                        <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                            Citations
                        </Typography>
                        {publication?.doi ? (
                            <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
                                <Citation doi={publication.doi} />
                                <CopyButtonCitation doi={publication.doi} />
                            </Stack>
                        ) : (
                            <Typography variant="body2" color="warning.main">
                                No citation available
                            </Typography>
                        )}
                    </Box>
                    {publication?.license ? (
                        <Box>
                            <Typography variant="h6" color="primary">
                                License
                            </Typography>
                            <DisplayLicenseInfo licenseId={publication.license} />
                        </Box>
                    ) : null}
                </Stack>
            </Box>
        </Box>
    );
}

function publicationListsUser(people: unknown[] | undefined, userId: string | undefined): boolean {
    if (!userId) return false;
    return (people ?? []).some((person) => {
        if (typeof person === 'string' || typeof person === 'number') return String(person) === userId;
        if (!person || typeof person !== 'object' || !('sub' in person)) return false;
        const sub = person.sub;
        return (typeof sub === 'string' || typeof sub === 'number') && String(sub) === userId;
    });
}

export default PublicationPageBasic;
