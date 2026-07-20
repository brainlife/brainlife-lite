import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IResource } from '@/models/Resource.model';
import { Box, Chip, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, CheckCircle2, CloudIcon, PauseCircle, Radar } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { formatResourceLastChecked } from '../ResourcesPage.helpers';

const avatarSx = {
    width: { xs: 80, sm: 88, lg: 96 },
    height: { xs: 80, sm: 88, lg: 96 },
    borderRadius: 1,
    flexShrink: 0,
} as const;

const cardSx = {
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 1,
    textDecoration: 'none',
    color: 'inherit',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    '&:hover': {
        borderColor: 'primary.light',
        boxShadow: 1,
    },
} as const;

const responsiveTextAlignSx = {
    textAlign: { xs: 'center', lg: 'left' },
} as const;

function ResourcesPageListItem({ resource }: { resource: IResource }) {
    const { data: taskData, isLoading: isLoadingTasks } = useQuery(
        resourceQueries.tasks.byResourceId(resource.active ? resource._id : undefined)
    );
    const runningJobCount = resource.active ? taskData?.running.length ?? 0 : 0;
    const maxTasks = resource.config?.maxtask;

    const statusChip = !resource.active ? (
        <Chip size="small" label="Inactive" icon={<PauseCircle size={14} />} variant="filled" />
    ) : resource.status === 'failed' ? (
        <Chip size="small" color="error" label="Failed" icon={<AlertTriangle size={14} />} variant="filled" />
    ) : resource.status === 'ok' ? (
        <Chip size="small" color="success" label="Healthy" icon={<CheckCircle2 size={14} />} variant="filled" />
    ) : (
        <Chip size="small" label="Unknown" variant="filled" />
    );

    return (
        <Paper component={RouterLink} to={`/resources/${resource._id}`} elevation={0} sx={cardSx}>
            <Stack
                direction={{ xs: 'column', lg: 'row' }}
                spacing={2}
                alignItems={{ lg: 'flex-start' }}
                sx={{ p: { xs: 2, md: 3 } }}
            >
                <Box sx={{ display: 'flex', justifyContent: { xs: 'center', lg: 'flex-start' }, flexShrink: 0 }}>
                    {resource.avatar ? (
                        <Box
                            component="img"
                            src={resource.avatar}
                            alt={resource.name}
                            sx={{ ...avatarSx, objectFit: 'cover' }}
                        />
                    ) : (
                        <Box
                            sx={{
                                ...avatarSx,
                                bgcolor: 'secondary.light',
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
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
                            ...responsiveTextAlignSx,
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
                                ...responsiveTextAlignSx,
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
                </Stack>

                <Stack spacing={1.25} sx={{ color: 'text.secondary', width: { xs: '100%', lg: 270 } }}>
                    {statusChip}

                    <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Radar size={15} />
                        <Typography variant="body2" noWrap>
                            Last check: {formatResourceLastChecked(resource.lastok_date)}
                        </Typography>
                    </Stack>

                    <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Activity size={15} />
                        {isLoadingTasks && resource.active ? (
                            <Skeleton variant="text" width={72} />
                        ) : (
                            <Typography variant="body2">
                                <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                    {runningJobCount}
                                    {maxTasks ? ` / ${maxTasks}` : ''}
                                </Box>{' '}
                                running
                            </Typography>
                        )}
                    </Stack>
                </Stack>
            </Stack>
        </Paper>
    );
}

export default ResourcesPageListItem;
