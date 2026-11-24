import AvatarGroup from '@/components/Avatar/AvatarGroup';
import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import OverflowItems from '@/components/OverflowItems';
import { IDatatypesMap } from '@/features/Apps/AppSettings.types';
import { IApp } from '@/models/App.model';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { GitBranch, Github, LayoutGrid } from 'lucide-react';
import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import AppsPageListItemDatatypes from './AppsPageListItemDatatypes';

const statusChipSx = {
    borderRadius: '12px',
    height: 20,
    typography: 'caption',
    px: 0.5,
    flexShrink: 0,
} as const;

const avatarSx = {
    width: 40,
    height: 40,
    borderRadius: 1,
    flexShrink: 0,
} as const;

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

function AppsPageListItem({
    app,
    datatypesMap,
    admins,
    isLoadingUsers,
    isUsersError,
    isFirst,
    isLast,
    height,
    isMine = false,
    isSelected = false,
    isDisabled = false,
    onSelect,
}: {
    app: IApp;
    datatypesMap: IDatatypesMap | undefined;
    admins: { id: string; user?: IAvatarProfileUser }[];
    isLoadingUsers: boolean;
    isUsersError: boolean;
    isFirst: boolean;
    isLast: boolean;
    height: number;
    isMine?: boolean;
    isSelected?: boolean;
    isDisabled?: boolean;
    onSelect?: () => void;
}) {
    const description = app.desc_override || app.desc;
    const tags = app.tags ?? [];
    const hasAuthorsOrGithub = admins.length > 0 || !!app.github || !!app.github_branch;
    const interactionProps = onSelect
        ? {
              role: 'button',
              'aria-pressed': isSelected,
              'aria-disabled': isDisabled,
              onClick: isDisabled ? undefined : onSelect,
          }
        : app._id
          ? { component: RouterLink, to: `/apps/${app._id}` }
          : {};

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
                {...interactionProps}
                sx={{
                    height: '100%',
                    display: 'block',
                    p: 2,
                    minWidth: 0,
                    boxSizing: 'border-box',
                    textDecoration: 'none',
                    color: 'inherit',
                    cursor: onSelect ? (isDisabled ? 'not-allowed' : 'pointer') : undefined,
                    opacity: isDisabled ? 0.5 : undefined,
                    bgcolor: isSelected ? 'action.selected' : undefined,
                    '&:hover': { bgcolor: isDisabled ? undefined : isSelected ? 'action.selected' : 'surfaceMuted' },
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
                                {isMine && (
                                    <Chip
                                        size="small"
                                        label="My app"
                                        color="primary"
                                        variant="outlined"
                                        sx={statusChipSx}
                                    />
                                )}
                                <Typography
                                    variant="body2"
                                    sx={{
                                        minWidth: 0,
                                        color: app.removed ? 'warning.dark' : 'primary.main',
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
                                                typography: 'caption',
                                                color: 'text.secondary',
                                                borderColor: 'divider',
                                            }}
                                        />
                                    )}
                                />
                            </Box>
                        </Stack>
                    </Box>
                    <AppsPageListItemDatatypes label="Inputs" entries={app.inputs} datatypesMap={datatypesMap} />
                    <AppsPageListItemDatatypes label="Outputs" entries={app.outputs} datatypesMap={datatypesMap} />
                </Box>
            </Box>
        </Paper>
    );
}

export default AppsPageListItem;
