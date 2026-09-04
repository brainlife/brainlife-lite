import AvatarProfile from '@/components/AvatarProfile/AvatarProfile';
import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import { IPublication } from '@models/Publication.model';
import { getId } from '@/utils/common';
import { Box, Chip, Link, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ExternalLink, LayoutGrid } from 'lucide-react';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import PublicationProjectAvatar from './PublicationProjectAvatar';
import { getPublicationAppIds } from '../hooks/useSearchPublications.helpers';
import { getAppLabel } from '@/components/selectors/AppSelector';

const MAX_VISIBLE_DATATYPES = 4;
const MAX_VISIBLE_APPS = 3;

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
    const { resolvedApps, privateAppCount } = useMemo(() => {
        const publicationAppIds = getPublicationAppIds(publication);
        const apps = publicationAppIds
            .filter((appId) => appsMap.has(appId))
            .map((appId) => appsMap.get(appId)!)
            .sort((left, right) =>
                getAppLabel(left).localeCompare(getAppLabel(right), undefined, { sensitivity: 'base' })
            );

        return {
            resolvedApps: apps,
            privateAppCount: publicationAppIds.filter((appId) => !appsMap.has(appId)).length,
        };
    }, [publication, appsMap]);
    const visibleDatatypes = datatypes.slice(0, MAX_VISIBLE_DATATYPES);
    const hiddenDatatypeCount = Math.max(0, datatypes.length - MAX_VISIBLE_DATATYPES);
    const visibleApps = resolvedApps.slice(0, MAX_VISIBLE_APPS);
    const hiddenAppCount = Math.max(0, resolvedApps.length - MAX_VISIBLE_APPS);
    const createDate = publication.create_date ? new Date(publication.create_date) : undefined;
    const formattedCreateDate =
        createDate && !Number.isNaN(createDate.getTime())
            ? createDate.toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
              })
            : 'Date unavailable';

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
                    alignItems: { xs: 'stretch', lg: 'flex-start' },
                    gap: { xs: 2, lg: 2 },
                    p: { xs: 2, md: 3 },
                    color: 'inherit',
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

                <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', xl: 'row' },
                            justifyContent: { xs: 'center', lg: 'flex-start' },
                            gap: { xs: 0, xl: 2 },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                            <Calendar size={15} />
                            <Typography variant="body2" noWrap color="text.secondary">
                                {formattedCreateDate}
                            </Typography>
                        </Box>

                        <Box>
                            {publication.doi ? (
                                <Link
                                    href={`https://doi.org/${publication.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    underline="always"
                                    color="text.secondary"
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
                        </Box>
                    </Box>

                    <Typography
                        component={publicationRoute ? RouterLink : 'p'}
                        to={publicationRoute}
                        variant="h6"
                        color="primary.main"
                        fontWeight={600}
                        sx={{
                            fontSize: { xs: '1rem', sm: '1.125rem' },
                            lineHeight: 'normal',
                            wordBreak: 'break-word',
                            textDecoration: 'none',
                            '&:hover': publicationRoute ? { textDecoration: 'underline' } : undefined,
                        }}
                    >
                        {publication.name || 'Untitled publication'}
                    </Typography>

                    {publication.desc && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                lineHeight: 'normal',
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

                    {(publication.tags || []).length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                            {(publication.tags || []).map((tag) => (
                                <Chip
                                    key={tag}
                                    size="small"
                                    label={tag}
                                    variant="filled"
                                    sx={{ borderRadius: '2px', fontSize: '0.7rem', height: 20 }}
                                />
                            ))}
                        </Box>
                    )}
                </Stack>
            </Box>

            {(datatypes.length > 0 || resolvedApps.length > 0 || privateAppCount > 0) && (
                <Box
                    sx={{
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: { xs: 2, md: 3 },
                        py: 1.5,
                    }}
                >
                    <Stack spacing={0.75}>
                        {datatypes.length > 0 && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ mr: 0.5, fontSize: '13px', textTransform: 'uppercase', minWidth: 80 }}
                                >
                                    Datatypes
                                </Typography>
                                {visibleDatatypes.map((datatype) => (
                                    <Datatype
                                        key={datatype._id}
                                        name={datatype.name || datatype._id || 'Datatype'}
                                        datatypeTags={[]}
                                        annotations={[]}
                                        displayMode="single-line-all"
                                        size="md"
                                        useShortName
                                        supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                                        supportsValidation={!!datatype.validator}
                                    />
                                ))}
                                {hiddenDatatypeCount > 0 && (
                                    <Typography sx={{ fontSize: '13px' }} variant="caption" color="text.secondary">
                                        +{hiddenDatatypeCount} more
                                    </Typography>
                                )}
                            </Box>
                        )}

                        {(resolvedApps.length > 0 || privateAppCount > 0) && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ textTransform: 'uppercase', letterSpacing: 0.4, minWidth: 80 }}
                                >
                                    Apps
                                </Typography>
                                {visibleApps.map((app) => (
                                    <Chip
                                        key={app._id}
                                        label={getAppLabel(app)}
                                        size="small"
                                        variant="outlined"
                                        icon={<LayoutGrid size={10} />}
                                        sx={{
                                            borderRadius: '4px',
                                            fontSize: '0.7rem',
                                            padding: '4px 8px',
                                            height: 20,
                                            maxWidth: 220,
                                        }}
                                    />
                                ))}
                                {hiddenAppCount > 0 && (
                                    <Tooltip
                                        title={resolvedApps
                                            .slice(MAX_VISIBLE_APPS)
                                            .map((app) => getAppLabel(app))
                                            .join(', ')}
                                    >
                                        <Typography variant="caption" color="text.secondary">
                                            +{hiddenAppCount} more
                                        </Typography>
                                    </Tooltip>
                                )}
                                {privateAppCount > 0 && (
                                    <Typography variant="caption" color="text.secondary">
                                        {resolvedApps.length > 0
                                            ? `(and ${privateAppCount} private app${privateAppCount === 1 ? '' : 's'})`
                                            : `${privateAppCount} private app${privateAppCount === 1 ? '' : 's'}`}
                                    </Typography>
                                )}
                            </Box>
                        )}
                    </Stack>
                </Box>
            )}
        </Paper>
    );
}

export default ResearchPublicationListItem;
