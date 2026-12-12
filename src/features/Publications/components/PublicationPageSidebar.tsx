import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import AvatarProfileList from '@/components/Avatar/AvatarProfileList';
import ExpandableText from '@/components/ExpandableText';
import PageSection from '@/components/Layout/PageSection';
import { projectQueries } from '@/domains/project/projectQueries';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Box, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

function publicationUserSubs(people: unknown[] | undefined): string[] {
    return (people ?? []).flatMap((person) => {
        if (typeof person === 'string' || typeof person === 'number') return [String(person)];
        if (!person || typeof person !== 'object' || !('sub' in person)) return [];
        const sub = person.sub;
        if (typeof sub !== 'string' && typeof sub !== 'number') return [];
        return [String(sub)];
    });
}

function PublicationPageSidebar({
    publication,
    projectId,
}: {
    publication: IPublicationDetail | null | undefined;
    projectId?: string;
}) {
    const authors = publication?.authors ?? [];
    const contributors = publication?.contributors ?? [];
    const fundings = publication?.fundings ?? [];
    const embeddedProject = typeof publication?.project === 'object' ? publication.project : undefined;
    const sourceProjectId =
        (typeof publication?.project === 'string' ? publication.project : embeddedProject?._id) || projectId;
    const { data: loadedProject } = useQuery(projectQueries.detail(sourceProjectId));
    const sourceProjectName = loadedProject?.name || embeddedProject?.name;
    const sourceProjectDesc = loadedProject?.desc || embeddedProject?.desc;
    const sourceProjectAvatar = loadedProject?.avatar || embeddedProject?.avatar;

    return (
        <Stack spacing={2}>
            {sourceProjectId ? (
                <PageSection title="Original Project">
                    <Stack direction="row" spacing={1.5} alignItems="flex-start">
                        <AvatarBrainlife
                            _id={sourceProjectId}
                            avatar={sourceProjectAvatar}
                            avatarProps={{ variant: 'rounded', sx: { width: 40, height: 40 } }}
                        />
                        <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                            <Link component={RouterLink} to={`/projects/${sourceProjectId}`} variant="body2">
                                {sourceProjectName || 'View project'}
                            </Link>
                            {sourceProjectDesc ? (
                                <Box color="text.secondary">
                                    <ExpandableText variant="body2" noOfLines={3}>
                                        {sourceProjectDesc} abc def
                                    </ExpandableText>
                                </Box>
                            ) : null}
                        </Stack>
                    </Stack>
                </PageSection>
            ) : null}

            <PageSection title="Authors">
                {authors.length === 0 ? (
                    <Typography variant="body2" color="warning.main">
                        No authors specified
                    </Typography>
                ) : (
                    <AvatarProfileList userIds={publicationUserSubs(authors)} displayName="fullname" />
                )}
            </PageSection>

            {contributors.length > 0 && (
                <PageSection title="Contributors">
                    <AvatarProfileList userIds={publicationUserSubs(contributors)} displayName="fullname" />
                </PageSection>
            )}

            {fundings.length > 0 && (
                <PageSection title="Funding Sources">
                    <Stack spacing={1.5}>
                        {fundings.map(({ id, _id, funder }, index) => (
                            <Stack key={_id || index} spacing={0.25}>
                                <Typography variant="body2" fontWeight="bold">
                                    {funder}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {id}
                                </Typography>
                            </Stack>
                        ))}
                    </Stack>
                </PageSection>
            )}
        </Stack>
    );
}

export default PublicationPageSidebar;
