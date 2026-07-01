import { resourceQueries } from '@/hooks/resourceQueries';
import { IResource } from '@/models/Resource.model';
import { Box, Chip, Paper, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, CheckCircle2, CloudIcon, PauseCircle, Radar } from 'lucide-react';
import { formatResourceLastChecked } from '../ResourcesPage.helpers';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';

function PublicResourceListItem({ resource }: { resource: IResource }) {
    const { data: taskData, isLoading: isLoadingTasks } = useQuery(
        resourceQueries.tasks.byResourceId(resource.active ? resource._id : undefined)
    );
    const runningJobCount = resource.active ? taskData?.running.length ?? 0 : 0;
    const maxTasks = resource.config?.maxtask;

    const statusChip = (() => {
        if (!resource.active) {
            return <Chip size="small" label="Inactive" icon={<PauseCircle size={14} />} variant="filled" />;
        }
        if (resource.status === 'failed') {
            return (
                <Chip size="small" color="error" label="failed" icon={<AlertTriangle size={14} />} variant="filled" />
            );
        }
        if (resource.status === 'ok') {
            return (
                <Chip size="small" color="success" label="Healthy" icon={<CheckCircle2 size={14} />} variant="filled" />
            );
        }
        return <Chip size="small" label="Unknown" variant="filled" />;
    })();

    const statusDisplay =
        resource.status === 'failed' && resource.status_msg ? (
            <Tooltip title={resource.status_msg} placement="top">
                <Box sx={{ display: 'inline-flex' }}>{statusChip}</Box>
            </Tooltip>
        ) : (
            statusChip
        );

    const resourceMetadata = (
        <Stack
            spacing={1.25}
            sx={{
                color: 'text.secondary',
                width: {
                    xs: '100%',
                    md: '320px',
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>{statusDisplay}</Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Radar size={15} />
                <Typography variant="body2" noWrap>
                    Last Healthcheck: {formatResourceLastChecked(resource.lastok_date)}
                </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Activity size={15} />
                {isLoadingTasks && resource.active ? (
                    <Skeleton variant="text" width={72} />
                ) : (
                    <Typography variant="body2">
                        <Typography component="span" variant="body2" fontWeight={600} color="text.primary">
                            {runningJobCount}
                            {maxTasks ? ` / ${maxTasks}` : ''}
                        </Typography>{' '}
                        running
                    </Typography>
                )}
            </Box>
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
                        {resource.avatar ? (
                            <Box
                                component="img"
                                src={resource.avatar}
                                alt={resource.name}
                                sx={{
                                    width: { xs: 80, sm: 88, lg: 96 },
                                    height: { xs: 80, sm: 88, lg: 96 },
                                    borderRadius: 1,
                                    objectFit: 'cover',
                                    flexShrink: 0,
                                }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    width: { xs: 80, sm: 88, lg: 96 },
                                    height: { xs: 80, sm: 88, lg: 96 },
                                    borderRadius: 1,
                                    bgcolor: 'secondary.light',
                                    color: 'primary.main',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <CloudIcon size={36} strokeWidth={1.75} />
                            </Box>
                        )}
                    </Box>

                    <Stack spacing={1.25} sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="h6"
                            color="primary.main"
                            fontWeight={600}
                            sx={{
                                fontSize: { xs: '1rem', sm: '1.125rem' },
                                lineHeight: 1.3,
                                wordBreak: 'break-word',
                            }}
                        >
                            {resource.name}
                        </Typography>

                        {resource.config?.desc && (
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
                                {resource.config.desc}
                            </Typography>
                        )}

                        <Box>
                            <AvatarProfileProjectUser
                                userId={resource.user_id ?? ''}
                                variant="dense"
                                displayName="fullname"
                            />
                        </Box>

                        <Box sx={{ display: { xs: 'block', lg: 'none' }, pt: 0.25 }}>{resourceMetadata}</Box>
                    </Stack>
                </Box>

                <Box
                    sx={{
                        display: { xs: 'none', lg: 'block' },
                        minWidth: 180,
                        flexShrink: 0,
                    }}
                >
                    {resourceMetadata}
                </Box>
            </Box>
        </Paper>
    );
}

export default PublicResourceListItem;
