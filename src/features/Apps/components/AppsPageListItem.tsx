import AvatarGroup from '@/components/Avatar/AvatarGroup';
import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import DatatypeNext from '@/components/DatatypeNext';
import OverflowItems from '@/components/OverflowItems';
import { IDatatypesMap } from '@/features/Apps/AppSettings.types';
import { IApp } from '@/models/App.model';
import { getId } from '@/utils/common';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { GitBranch, Github, LayoutGrid } from 'lucide-react';
import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';

const statusChipSx = {
    borderRadius: '12px',
    height: 20,
    fontSize: '0.6875rem',
    px: 0.5,
    flexShrink: 0,
} as const;

const avatarSx = {
    width: 40,
    height: 40,
    borderRadius: 1,
    flexShrink: 0,
} as const;

type AppDatatypeEntry = {
    id?: string;
    _id?: string;
    datatype?: IApp['inputs'][number]['datatype'];
    datatype_tags?: string[];
    optional?: boolean;
    datatype_tags_pass?: string | null;
};

type AppDatatypeRow = {
    key: string;
    name: string;
    tags: string[];
    optional?: boolean;
    datatypeTagsPassInputId?: string;
};

function getIoDatatypeName(datatype: AppDatatypeEntry['datatype'], datatypesMap: IDatatypesMap | undefined): string {
    if (datatype && typeof datatype === 'object' && datatype.name) return datatype.name;
    const datatypeId = getId(datatype);
    return (datatypeId && datatypesMap?.get(datatypeId)?.datatype.name) || '';
}

function getAppDatatypeRows(entries: AppDatatypeEntry[], datatypesMap: IDatatypesMap | undefined): AppDatatypeRow[] {
    return entries
        .flatMap((entry, index) => {
            const name = getIoDatatypeName(entry.datatype, datatypesMap);
            if (!name) return [];

            return [
                {
                    key: entry.id || entry._id || `${name}-${index}`,
                    name,
                    tags: (entry.datatype_tags ?? []).filter(Boolean),
                    optional: entry.optional,
                    datatypeTagsPassInputId: entry.datatype_tags_pass || undefined,
                },
            ];
        })
        .sort((left, right) =>
            formatDatatypeToShortName(left.name).localeCompare(formatDatatypeToShortName(right.name), undefined, {
                sensitivity: 'base',
            })
        );
}

function AppMeta({ icon, label, shrink = true }: { icon: ReactNode; label: string; shrink?: boolean }) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                color: 'text.secondary',
                minWidth: shrink ? 0 : 'auto',
                flex: shrink ? '0 1 auto' : '0 0 auto',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{icon}</Box>
            <Typography variant="caption" noWrap title={label} sx={{ lineHeight: 1.2 }}>
                {label}
            </Typography>
        </Box>
    );
}

function AppDatatypeSideCell({
    label,
    entries,
    datatypesMap,
}: {
    label: string;
    entries: AppDatatypeEntry[];
    datatypesMap: IDatatypesMap | undefined;
}) {
    const isNarrowScreen = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true });

    if (entries.length === 0) {
        return <SideCell label={`no ${label.toLowerCase()}`}>{null}</SideCell>;
    }

    const datatypes = getAppDatatypeRows(entries, datatypesMap);

    return (
        <SideCell label={label}>
            <OverflowItems
                items={datatypes}
                orientation={isNarrowScreen ? 'horizontal' : 'vertical'}
                getItemKey={(datatype) => datatype.key}
                gap={0}
                getHiddenTitle={(hiddenDatatypes) =>
                    hiddenDatatypes.map((datatype) => formatDatatypeToShortName(datatype.name)).join(', ')
                }
                renderItem={(datatype) => (
                    <DatatypeNext
                        name={datatype.name}
                        datatypeTags={datatype.tags}
                        optional={datatype.optional}
                        useShortName
                        size="sm"
                        fullWidth={false}
                    />
                )}
            />
        </SideCell>
    );
}

function SideCell({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                alignItems: { xs: 'center', md: 'flex-start' },
                justifyContent: 'flex-start',
                alignSelf: 'stretch',
                pl: { xs: 6.5, md: 0 },
                width: { xs: '100%', md: 140, lg: 176 },
                flexShrink: 0,
                minHeight: 0,
                maxHeight: '100%',
                overflow: 'hidden',
            }}
        >
            {label && (
                <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, minWidth: 64 }}>
                    {label}
                </Typography>
            )}
            {children && (
                <Box sx={{ display: 'flex', flex: 1, minWidth: 0, minHeight: 0, width: '100%' }}>{children}</Box>
            )}
        </Box>
    );
}

function AppsPageListItem({
    app,
    datatypesMap,
    admins,
    isLoadingUsers,
    isUsersError,
    isFirst,
    isLast,
    height,
}: {
    app: IApp;
    datatypesMap: IDatatypesMap | undefined;
    admins: { id: string; user?: IAvatarProfileUser }[];
    isLoadingUsers: boolean;
    isUsersError: boolean;
    isFirst: boolean;
    isLast: boolean;
    height: number;
}) {
    const description = app.desc_override || app.desc;
    const tags = app.tags ?? [];
    const hasAuthorsOrGithub = admins.length > 0 || !!app.github || !!app.github_branch;

    return (
        <Paper
            elevation={0}
            sx={{
                height,
                borderBottom: isLast ? 'none' : '1px solid',
                boxSizing: 'border-box',
                borderColor: 'divider',
                minHeight: height,
                maxHeight: height,
                overflow: 'hidden',
                borderTopLeftRadius: isFirst ? undefined : 0,
                borderTopRightRadius: isFirst ? undefined : 0,
                borderBottomLeftRadius: isLast ? undefined : 0,
                borderBottomRightRadius: isLast ? undefined : 0,
            }}
        >
            <Box
                {...(app._id ? { component: RouterLink, to: `/apps/${app._id}` } : {})}
                sx={{
                    height: '100%',
                    display: 'block',
                    p: 2,
                    minWidth: 0,
                    boxSizing: 'border-box',
                    textDecoration: 'none',
                    color: 'inherit',
                    '&:hover': { bgcolor: 'surfaceMuted' },
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'stretch',
                        flexDirection: { xs: 'column', md: 'row' },
                        gap: { xs: 0, md: 1 },
                        height: '100%',
                        minWidth: 0,
                        minHeight: 0,
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1.5,
                            flex: 1,
                            minWidth: 0,
                            minHeight: 0,
                            overflow: 'hidden',
                        }}
                    >
                        {app.avatar ? (
                            <Box component="img" src={app.avatar} alt="" sx={{ ...avatarSx, objectFit: 'cover' }} />
                        ) : (
                            <Box
                                sx={{
                                    ...avatarSx,
                                    bgcolor: 'secondary.main',
                                    color: 'secondary.contrastText',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <LayoutGrid size={20} strokeWidth={1.75} />
                            </Box>
                        )}

                        <Stack spacing={0.35} sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, minWidth: 0 }}>
                                {app.removed && (
                                    <Chip
                                        size="small"
                                        label="Removed"
                                        color="warning"
                                        variant="filled"
                                        sx={statusChipSx}
                                    />
                                )}
                                {app.deprecated_by && (
                                    <Chip
                                        size="small"
                                        label="Deprecated"
                                        color="secondary"
                                        variant="filled"
                                        sx={statusChipSx}
                                    />
                                )}
                                <Typography
                                    variant="body2"
                                    sx={{
                                        minWidth: 0,
                                        color: app.removed ? 'error.main' : 'primary.main',
                                    }}
                                    className="line-clamp-1"
                                >
                                    {app.name}
                                </Typography>
                            </Box>

                            {description && (
                                <Typography variant="body2" color="text.secondary" className="line-clamp-1">
                                    {description}
                                </Typography>
                            )}

                            {hasAuthorsOrGithub && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                                    <AvatarGroup users={admins} isLoading={isLoadingUsers} isError={isUsersError} />
                                    {(app.github || app.github_branch) && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                                            {app.github && <AppMeta icon={<Github size={13} />} label={app.github} />}
                                            {app.github_branch && (
                                                <AppMeta
                                                    icon={<GitBranch size={13} />}
                                                    label={app.github_branch}
                                                    shrink={false}
                                                />
                                            )}
                                        </Box>
                                    )}
                                </Box>
                            )}

                            <Box sx={{ pt: 0.5, minWidth: 0 }}>
                                <OverflowItems
                                    items={tags}
                                    getItemKey={(tag, index) => `${tag}-${index}`}
                                    getHiddenTitle={(hiddenTags) => hiddenTags.join(', ')}
                                    renderItem={(tag) => (
                                        <Chip
                                            label={tag}
                                            title={tag}
                                            size="small"
                                            variant="outlined"
                                            sx={{
                                                height: 20,
                                                maxWidth: 160,
                                                flexShrink: 0,
                                                borderRadius: '6px',
                                                fontSize: '0.6875rem',
                                                color: 'text.secondary',
                                                borderColor: 'divider',
                                            }}
                                        />
                                    )}
                                />
                            </Box>
                        </Stack>
                    </Box>
                    <AppDatatypeSideCell label="Inputs" entries={app.inputs} datatypesMap={datatypesMap} />
                    <AppDatatypeSideCell label="Outputs" entries={app.outputs} datatypesMap={datatypesMap} />
                </Box>
            </Box>
        </Paper>
    );
}

export default AppsPageListItem;
