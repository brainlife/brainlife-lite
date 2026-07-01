import AvatarProfile from '@/components/AvatarProfile/AvatarProfile';
import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import { IPublication } from '@models/Publication.model';
import { getId } from '@/utils/common';
import { Box, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ExternalLink } from 'lucide-react';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import PublicationProjectAvatar from './PublicationProjectAvatar';
import { getPublicationAppIds, getResearchAppLabel } from '../hooks/useSearchPublications.helpers';

function ResearchPublicationListItem({
    publication,
    projectsMap,
    usersMap,
    appsMap,
    isLoadingAuthors,
}: {
    publication: IPublication;
    projectsMap: Map<string, IProject>;
    usersMap: Map<string, IBrainlifeLiteProfile>;
    appsMap: Map<string, IApp>;
    isLoadingAuthors: boolean;
}) {
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const projectId = getId(publication.project);
    const project = projectId ? projectsMap.get(projectId) : undefined;
    const publicationRoute = publication._id ? `/publications/${publication._id}` : undefined;
    const authors = publication.authors || [];
    const datatypes = useMemo(() => {
        const embeddedDatatypesById = new Map<string, IDataType>();

        (publication.releases || []).forEach((release) => {
            (release.sets || []).forEach((set) => {
                if (!set.datatype?._id || embeddedDatatypesById.has(set.datatype._id)) return;
                embeddedDatatypesById.set(set.datatype._id, set.datatype);
            });
        });

        return Array.from(embeddedDatatypesById.entries())
            .map(([datatypeId, embeddedDatatype]) => datatypesMap?.get(datatypeId)?.datatype ?? embeddedDatatype)
            .filter((datatype): datatype is IDataType => !!datatype?._id)
            .sort((left, right) =>
                (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
            );
    }, [publication.releases, datatypesMap]);
    const { visibleApps, privateAppCount } = useMemo(() => {
        const publicationAppIds = getPublicationAppIds(publication);
        const resolvedApps = publicationAppIds
            .filter((appId) => appsMap.has(appId))
            .map((appId) => appsMap.get(appId)!)
            .sort((left, right) =>
                getResearchAppLabel(left).localeCompare(getResearchAppLabel(right), undefined, { sensitivity: 'base' })
            );

        return {
            visibleApps: resolvedApps,
            privateAppCount: publicationAppIds.filter((appId) => !appsMap.has(appId)).length,
        };
    }, [publication, appsMap]);
    const createDate = publication.create_date ? new Date(publication.create_date) : undefined;
    const formattedCreateDate =
        createDate && !Number.isNaN(createDate.getTime())
            ? createDate.toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
              })
            : 'Date unavailable';

    const publicationMetadata = (
        <Stack
            spacing={1}
            direction={{ xs: 'row', lg: 'column' }}
            flexWrap="wrap"
            sx={{
                alignItems: { xs: 'center', lg: 'flex-start' },
                gap: { xs: 1.5, lg: 1 },
                color: 'text.secondary',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                <Calendar size={15} />
                <Typography variant="body2" noWrap>
                    {formattedCreateDate}
                </Typography>
            </Box>

            {publication.doi ? (
                <Link
                    href={`https://doi.org/${publication.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="hover"
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        typography: 'body2',
                        fontWeight: 500,
                        wordBreak: 'break-all',
                    }}
                >
                    DOI: {publication.doi}
                    <ExternalLink size={14} />
                </Link>
            ) : (
                <Typography variant="body2" color="text.secondary">
                    No DOI
                </Typography>
            )}
        </Stack>
    );

    return (
        <Paper
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                    borderColor: 'primary.light',
                    boxShadow: 1,
                },
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', lg: 'row' },
                    gap: { xs: 2, lg: 3 },
                    p: { xs: 2, md: 3 },
                    color: 'inherit',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', lg: 'row' },
                        alignItems: { xs: 'stretch', lg: 'flex-start' },
                        gap: { xs: 2, lg: 2 },
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: { xs: 'center', lg: 'flex-start' },
                            flexShrink: 0,
                        }}
                    >
                        <PublicationProjectAvatar
                            project={project}
                            variant="rounded"
                            sx={{
                                width: { xs: 80, sm: 88, lg: 96 },
                                height: { xs: 80, sm: 88, lg: 96 },
                                flexShrink: 0,
                                bgcolor: 'secondary.light',
                                color: 'primary.main',
                                fontWeight: 600,
                            }}
                        >
                            {(publication.name || 'P').charAt(0).toUpperCase()}
                        </PublicationProjectAvatar>
                    </Box>

                    <Stack spacing={1.25} sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            component={publicationRoute ? RouterLink : 'p'}
                            to={publicationRoute}
                            variant="h6"
                            color="primary.main"
                            fontWeight={600}
                            sx={{
                                fontSize: { xs: '1rem', sm: '1.125rem' },
                                lineHeight: 1.3,
                                wordBreak: 'break-word',
                                textDecoration: 'none',
                                '&:hover': publicationRoute ? { textDecoration: 'underline' } : undefined,
                            }}
                        >
                            {publication.name || 'Untitled publication'}
                        </Typography>

                        {(publication.tags || []).length > 0 && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                                {(publication.tags || []).map((tag) => (
                                    <Chip
                                        key={tag}
                                        size="small"
                                        label={tag}
                                        variant="filled"
                                        sx={{ borderRadius: '2px' }}
                                    />
                                ))}
                            </Box>
                        )}

                        {publication.desc && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    lineHeight: 1.7,
                                    display: '-webkit-box',
                                    WebkitLineClamp: { xs: 2, sm: 3 },
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                }}
                            >
                                {publication.desc}
                            </Typography>
                        )}

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
                            {authors.map((authorId) => {
                                const author = usersMap.get(authorId);

                                return (
                                    <AvatarProfile
                                        key={authorId}
                                        isLoading={isLoadingAuthors && !author}
                                        user={
                                            author
                                                ? {
                                                      fullname: author.fullname,
                                                      username: author.username,
                                                      email: author.email,
                                                      avatar: author.avatar,
                                                      bio: author.profile?.public?.bio,
                                                      institution: author.profile?.public?.institution,
                                                  }
                                                : undefined
                                        }
                                        displayName="fullname"
                                        variant="dense"
                                    />
                                );
                            })}
                            {authors.length === 0 && (
                                <Typography variant="caption" color="text.secondary">
                                    No authors listed
                                </Typography>
                            )}
                        </Box>

                        <Box sx={{ display: { xs: 'block', lg: 'none' }, pt: 0.25 }}>{publicationMetadata}</Box>
                    </Stack>
                </Box>

                <Box
                    sx={{
                        display: { xs: 'none', lg: 'block' },
                        minWidth: 180,
                        flexShrink: 0,
                    }}
                >
                    {publicationMetadata}
                </Box>
            </Box>

            {(visibleApps.length > 0 || privateAppCount > 0) && (
                <Box
                    sx={{
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: { xs: 2, md: 3 },
                        py: 1.5,
                    }}
                >
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
                        {visibleApps.map((app) => (
                            <Chip
                                key={app._id}
                                size="small"
                                label={getResearchAppLabel(app)}
                                variant="outlined"
                                color="info"
                                sx={{ borderRadius: '2px' }}
                            />
                        ))}
                        {privateAppCount > 0 && (
                            <Typography variant="body2" color="text.secondary">
                                {visibleApps.length > 0
                                    ? `(and ${privateAppCount} private app${privateAppCount === 1 ? '' : 's'})`
                                    : `${privateAppCount} private app${privateAppCount === 1 ? '' : 's'}`}
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}

            {datatypes.length > 0 && (
                <Box
                    sx={{
                        gap: 0.75,
                        display: 'flex',
                        flexWrap: 'wrap',
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: { xs: 2, md: 3 },
                        py: 1.5,
                    }}
                >
                    {datatypes.map((datatype) => (
                        <Box sx={{ maxWidth: '200px' }} key={datatype._id}>
                            <Datatype
                                name={datatype.name || ''}
                                useShortName
                                displayMode="single-line-all"
                                datatypeTags={[]}
                                annotations={[]}
                                supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                                supportsValidation={!!datatype.validator}
                            />
                        </Box>
                    ))}
                </Box>
            )}
        </Paper>
    );
}

export default ResearchPublicationListItem;
