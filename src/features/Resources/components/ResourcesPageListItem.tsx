import AvatarGroup from '@/domains/user/AvatarGroup';
import { IAvatarProfileUser } from '@/domains/user/AvatarProfile';
import PageSectionListItem from '@/ui/Layout/PageSectionListItem';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { IResource } from '@/domains/resource/Resource.model';
import { Box, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, CheckCircle2, Cpu, PauseCircle, Radar } from 'lucide-react';
import { ReactNode } from 'react';
import { formatResourceLastChecked, resolveResourceAvatar } from '../ResourcesPage.helpers';
import BrandAvatar from '@/ui/BrandAvatar';

const statusChipSx = {
    borderRadius: '12px',
    height: 20,
    typography: 'caption',
    px: 0.5,
    flexShrink: 0,
    '& .MuiChip-icon': {
        marginRight: '0px',
    },
} as const;

const avatarSx = {
    width: 40,
    height: 40,
    borderRadius: 1,
    flexShrink: 0,
} as const;

function ResourceMeta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, color: 'text.secondary' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>{icon}</Box>
            <Typography variant="caption" sx={{ lineHeight: 1.2 }}>
                {children}
            </Typography>
        </Box>
    );
}

function ResourceStatusChip({ resource }: { resource: IResource }) {
    if (!resource.active) {
        return (
            <Chip size="small" label="Inactive" icon={<PauseCircle size={12} />} variant="filled" sx={statusChipSx} />
        );
    }
    if (resource.status === 'failed') {
        return (
            <Chip
                size="small"
                color="error"
                label="Failed"
                icon={<AlertTriangle size={12} />}
                variant="filled"
                sx={statusChipSx}
            />
        );
    }
    if (resource.status === 'ok') {
        return (
            <Chip
                size="small"
                color="success"
                label="Healthy"
                icon={<CheckCircle2 size={12} />}
                variant="filled"
                sx={statusChipSx}
            />
        );
    }
    return <Chip size="small" label="Unknown" variant="filled" sx={statusChipSx} />;
}

function ResourcesPageListItem({
    resource,
    users,
    isLoadingUsers,
    isUsersError,
}: {
    resource: IResource;
    users: { id: string; user?: IAvatarProfileUser }[];
    isLoadingUsers: boolean;
    isUsersError: boolean;
}) {
    const { data: taskData, isLoading: isLoadingTasks } = useQuery(
        resourceQueries.tasks.byResourceId(resource.active ? resource._id : undefined)
    );
    const runningJobCount = resource.active ? taskData?.running.length ?? 0 : 0;
    const maxTasks = resource.config?.maxtask;

    return (
        <PageSectionListItem to={resource._id ? `/resources/${resource._id}` : undefined}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0, minHeight: '70px' }}>
                <BrandAvatar
                    badge={Cpu}
                    avatar={resolveResourceAvatar(resource.avatar)}
                    alt=""
                    iconSize={20}
                    sx={avatarSx}
                />

                <Stack spacing={0.35} sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, minWidth: 0 }}>
                        <Typography
                            variant="body2"
                            sx={{
                                color: 'primary.main',
                                flex: 1,
                                minWidth: 0,
                                wordBreak: 'break-word',
                            }}
                        >
                            {resource.name}
                        </Typography>
                        <ResourceStatusChip resource={resource} />
                    </Box>

                    {resource.config?.desc && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                                lineHeight: 1.35,
                                display: '-webkit-box',
                                WebkitLineClamp: 1,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                wordBreak: 'break-word',
                            }}
                        >
                            {resource.config.desc}
                        </Typography>
                    )}

                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 1.25,
                            pt: 0.25,
                        }}
                    >
                        <AvatarGroup users={users} isLoading={isLoadingUsers} isError={isUsersError} />
                        <ResourceMeta icon={<Radar size={13} />}>
                            Last check: {formatResourceLastChecked(resource.lastok_date)}
                        </ResourceMeta>
                        <ResourceMeta icon={<Activity size={13} />}>
                            {isLoadingTasks && resource.active ? (
                                <Skeleton variant="text" width={72} sx={{ display: 'inline-block' }} />
                            ) : (
                                <>
                                    {runningJobCount}
                                    {maxTasks ? ` / ${maxTasks}` : ''} running
                                </>
                            )}
                        </ResourceMeta>
                    </Box>
                </Stack>
            </Box>
        </PageSectionListItem>
    );
}

export default ResourcesPageListItem;
