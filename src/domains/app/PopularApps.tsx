import AvatarBrainlife from '@/ui/AvatarBrainlife';
import { appQueries } from '@/domains/app/appQueries';
import { IApp } from '@/domains/app/App.model';
import { Box, Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { lineClampSx } from '@/ui/sx.helpers';

const POPULAR_APP_COUNT = 6;

function PopularAppCard({
    app,
    isSelected = false,
    isDisabled = false,
    onSelect,
}: {
    app: IApp;
    isSelected?: boolean;
    isDisabled?: boolean;
    onSelect?: () => void;
}) {
    const description = app.desc_override || app.desc;
    const interactionProps = onSelect
        ? {
              role: 'button',
              'aria-pressed': isSelected,
              'aria-disabled': isDisabled,
              onClick: isDisabled ? undefined : onSelect,
          }
        : { component: RouterLink, to: `/apps/${app._id}` };

    let cursor: string | undefined;
    if (onSelect) cursor = isDisabled ? 'not-allowed' : 'pointer';
    let hoverBgcolor: string | undefined;
    if (!isDisabled) hoverBgcolor = isSelected ? 'action.selected' : 'surfaceMuted';

    return (
        <Paper
            elevation={0}
            {...interactionProps}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                maxHeight: 150,
                overflow: 'hidden',
                p: 1.5,
                textDecoration: 'none',
                color: 'inherit',
                cursor,
                opacity: isDisabled ? 0.5 : undefined,
                bgcolor: isSelected ? 'action.selected' : undefined,
                '&:hover': {
                    bgcolor: hoverBgcolor,
                },
            }}
        >
            <Stack spacing={1} sx={{ flex: 1, minWidth: 0, minHeight: 0 }}>
                <Stack direction="row" spacing={1.5} sx={{ minWidth: 0 }}>
                    <AvatarBrainlife
                        _id={app._id}
                        avatar={app.avatar}
                        avatarProps={{
                            variant: 'rounded',
                            alt: '',
                            sx: { width: 40, height: 40, flexShrink: 0 },
                        }}
                    />
                    <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                        <Typography sx={lineClampSx(1)} variant="body2" color="primary">
                            {app.name}
                        </Typography>
                        {description && (
                            <Typography sx={lineClampSx(2)} variant="data" color="text.secondary">
                                {description}
                            </Typography>
                        )}
                    </Stack>
                </Stack>
            </Stack>
        </Paper>
    );
}

function PopularAppsSkeleton() {
    return (
        <Grid container spacing={1.5}>
            {Array.from({ length: POPULAR_APP_COUNT }, (_, index) => (
                <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Paper elevation={0} sx={{ p: 1.5 }}>
                        <Stack spacing={1}>
                            <Stack direction="row" spacing={1.5}>
                                <Skeleton variant="rounded" width={40} height={40} sx={{ flexShrink: 0 }} />
                                <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                                    <Skeleton variant="text" width="70%" height={22} />
                                    <Skeleton variant="text" width="90%" />
                                </Stack>
                            </Stack>
                            <Stack direction="row" spacing={1.5}>
                                <Stack spacing={0.5} sx={{ flex: 1 }}>
                                    <Skeleton variant="text" width={48} height={16} />
                                    <Skeleton variant="text" width="80%" height={18} />
                                    <Skeleton variant="text" width="60%" height={18} />
                                </Stack>
                                <Stack spacing={0.5} sx={{ flex: 1 }}>
                                    <Skeleton variant="text" width={56} height={16} />
                                    <Skeleton variant="text" width="80%" height={18} />
                                    <Skeleton variant="text" width="60%" height={18} />
                                </Stack>
                            </Stack>
                        </Stack>
                    </Paper>
                </Grid>
            ))}
        </Grid>
    );
}

function PopularApps({
    selectedAppId,
    disabledAppIds,
    onSelectApp,
}: {
    selectedAppId?: string;
    disabledAppIds?: Set<string>;
    onSelectApp?: (app: IApp) => void;
}) {
    const { data: apps, isLoading, isError } = useQuery(appQueries.mostPopular(POPULAR_APP_COUNT));
    const popularApps = (apps ?? []).slice(0, POPULAR_APP_COUNT);

    if (isError || (!isLoading && popularApps.length === 0)) return null;

    return (
        <Box>
            <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                Popular
            </Typography>
            {isLoading ? (
                <PopularAppsSkeleton />
            ) : (
                <Grid container spacing={1.5}>
                    {popularApps.map((app) => (
                        <Grid key={app._id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <PopularAppCard
                                app={app}
                                isSelected={!!selectedAppId && app._id === selectedAppId}
                                isDisabled={disabledAppIds?.has(app._id)}
                                onSelect={onSelectApp ? () => onSelectApp(app) : undefined}
                            />
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
}

export default PopularApps;
