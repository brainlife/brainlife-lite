import AvatarGroup from '@/components/Avatar/AvatarGroup';
import { legacyBrainlifeStringToColor } from '@/components/DatatypeChakra';
import { CHIP_STYLES } from '@/components/DatatypeNext';
import DatatypeOutlineChip from '@/components/DatatypeOutlineChip';
import PageSectionListItem from '@/components/Layout/PageSectionListItem';
import { getAppLabel } from '@/components/selectors/AppSelector';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { IApp, IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { getId } from '@/utils/common';
import { IPublication } from '@models/Publication.model';
import { Box, Chip, Link, Stack, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ExternalLink } from 'lucide-react';
import { ReactNode, useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { getPublicationAppIds } from '../hooks/useSearchPublications.helpers';
import PublicationProjectAvatar from './PublicationProjectAvatar';

const MAX_VISIBLE_DATATYPES = 8;
const MAX_VISIBLE_APPS = 3;

const aboveRowLinkSx = {
    position: 'relative',
    zIndex: 1,
} as const;

const sideTagSx = {
    ...aboveRowLinkSx,
    height: 20,
    maxWidth: 140,
    borderRadius: '6px',
    fontSize: '0.6875rem',
    '& .MuiChip-label': {
        px: 0.7,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
} as const;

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
        <PageSectionListItem
            sx={publicationRoute ? { position: 'relative', '&:hover': { bgcolor: 'surfaceMuted' } } : undefined}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    flexDirection: { xs: 'column', md: 'row' },
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <PublicationProjectAvatar
                        project={project}
                        variant="rounded"
                        sx={{
                            width: 40,
                            height: 40,
                            flexShrink: 0,
                            bgcolor: 'secondary.main',
                            color: 'secondary.contrastText',
                        }}
                    >
                        {(publication.name || 'P').charAt(0).toUpperCase()}
                    </PublicationProjectAvatar>

                    <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0, mb: { xs: 1, md: 0 } }}>
                        {publicationRoute ? (
                            <Link
                                component={RouterLink}
                                to={publicationRoute}
                                variant="body1"
                                underline="none"
                                sx={{
                                    minWidth: 0,
                                    wordBreak: 'break-word',
                                    '&::after': {
                                        content: '""',
                                        position: 'absolute',
                                        inset: 0,
                                    },
                                }}
                            >
                                {publication.name || 'Untitled publication'}
                            </Link>
                        ) : (
                            <Typography
                                variant="body1"
                                color="primary.main"
                                sx={{ minWidth: 0, wordBreak: 'break-word' }}
                            >
                                {publication.name || 'Untitled publication'}
                            </Typography>
                        )}

                        {publication.desc && (
                            <Typography variant="body2" color="text.secondary">
                                {publication.desc}
                            </Typography>
                        )}

                        {(authors.length > 0 || (publication.tags || []).length > 0) && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                                <AvatarGroup
                                    users={authors.map((authorId) => ({
                                        id: authorId,
                                        user: usersMap.get(authorId),
                                    }))}
                                    isLoading={isLoadingAuthors}
                                />

                                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
                                    {(publication.tags || []).map((tag) => (
                                        <Chip
                                            key={tag}
                                            size="small"
                                            label={tag}
                                            variant="filled"
                                            sx={{ borderRadius: '3px', fontSize: '10px', height: 18 }}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        )}

                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                color: 'text.secondary',
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Calendar size={13} />
                                <Typography variant="caption" noWrap>
                                    {formattedCreateDate}
                                </Typography>
                            </Box>
                            {publication.doi && (
                                <Link
                                    href={`https://doi.org/${publication.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    underline="hover"
                                    color="inherit"
                                    onClick={(event) => event.stopPropagation()}
                                    sx={{
                                        ...aboveRowLinkSx,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 0.5,
                                        typography: 'caption',
                                    }}
                                >
                                    DOI
                                    <ExternalLink size={12} />
                                </Link>
                            )}
                        </Box>
                    </Stack>
                </Box>

                <SideCell label={datatypes.length > 0 ? 'Datatypes' : undefined}>
                    {visibleDatatypes.map((datatype) => {
                        const name = datatype.name || datatype._id || 'Datatype';
                        return (
                            <Box key={datatype._id} sx={aboveRowLinkSx}>
                                <DatatypeOutlineChip
                                    label={formatDatatypeToShortName(name)}
                                    color={legacyBrainlifeStringToColor(name)}
                                    title={datatype.name}
                                    chipStyle={CHIP_STYLES.sm}
                                />
                            </Box>
                        );
                    })}
                    {hiddenDatatypeCount > 0 && (
                        <Tooltip
                            title={datatypes
                                .slice(MAX_VISIBLE_DATATYPES)
                                .map((datatype) => datatype.name || datatype._id || 'Datatype')
                                .join(', ')}
                        >
                            <Chip label={`+${hiddenDatatypeCount}`} size="small" variant="outlined" sx={sideTagSx} />
                        </Tooltip>
                    )}
                </SideCell>

                <SideCell label={resolvedApps.length > 0 || privateAppCount > 0 ? 'Apps' : undefined}>
                    {visibleApps.map((app) => (
                        <Chip
                            key={app._id}
                            label={getAppLabel(app)}
                            size="small"
                            variant="outlined"
                            title={getAppLabel(app)}
                            sx={{
                                ...sideTagSx,
                                color: 'text.secondary',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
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
                            <Chip label={`+${hiddenAppCount}`} size="small" variant="outlined" sx={sideTagSx} />
                        </Tooltip>
                    )}
                    {privateAppCount > 0 && (
                        <Typography variant="caption" color="text.secondary" sx={{ width: '100%' }}>
                            {resolvedApps.length > 0
                                ? `and ${privateAppCount} private app${privateAppCount === 1 ? '' : 's'}`
                                : `${privateAppCount} private app${privateAppCount === 1 ? '' : 's'}`}
                        </Typography>
                    )}
                </SideCell>
            </Box>
        </PageSectionListItem>
    );
}

function SideCell({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'center',
                alignItems: 'center',
                alignSelf: 'stretch',
                gap: 0.4,
                pb: 0.5,
                pl: { xs: 6.5, md: 1 },
                pr: { md: 1 },
                width: { xs: '100%', md: 150, lg: 180 },
                flexShrink: 0,
                overflow: 'hidden',
            }}
        >
            {label && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                        display: { xs: 'inline', md: 'none' },
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        minWidth: 64,
                    }}
                >
                    {label}
                </Typography>
            )}
            {children}
        </Box>
    );
}

export default ResearchPublicationListItem;
