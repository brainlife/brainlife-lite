import AvatarGroup from '@/components/Avatar/AvatarGroup';
import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import { getMuiPaletteColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { IProject, IProjectInstanceStat } from '@/models/Project.model';
import { Avatar, Box, Tooltip, Typography } from '@mui/material';
import { BrainCog, Calendar, Globe, LockIcon, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const INSTANCE_STATUS_ORDER: (keyof IProjectInstanceStat)[] = ['finished', 'running', 'requested', 'stopped', 'failed'];

function formatProjectDate(dateString: string | undefined): string | undefined {
    if (!dateString) return undefined;
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return undefined;
    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function ProjectTaskStatusBar({ instances }: { instances: IProjectInstanceStat | null | undefined }) {
    const segments = INSTANCE_STATUS_ORDER.map((status) => ({
        status,
        count: instances?.[status] || 0,
        color: `${getMuiPaletteColorForTaskStatus(status as ETaskStatus)}.main`,
    })).filter((segment) => segment.count > 0);

    const total = segments.reduce((sum, segment) => sum + segment.count, 0);

    const tooltip = total
        ? segments.map((segment) => `${segment.status}: ${segment.count}`).join(' · ')
        : 'No tasks yet';

    return (
        <Tooltip title={tooltip} arrow placement="top">
            <Box
                sx={{
                    display: 'flex',
                    width: '100%',
                    flexShrink: 0,
                    height: 8,
                    borderRadius: 999,
                    bgcolor: 'divider',
                    overflow: 'hidden',
                    gap: total > 0 ? '2px' : 0,
                }}
            >
                {segments.map((segment) => (
                    <Box
                        key={segment.status}
                        sx={{
                            flexGrow: segment.count,
                            flexBasis: 0,
                            minWidth: 6,
                            height: '100%',
                            bgcolor: segment.color,
                            borderRadius: 999,
                        }}
                    />
                ))}
            </Box>
        </Tooltip>
    );
}

function CardProjectsListItem({
    project,
    participants,
    isLoadingUsers,
    isUsersError,
}: {
    project: IProject;
    participants: { id: string; user?: IAvatarProfileUser }[];
    isLoadingUsers: boolean;
    isUsersError: boolean;
}) {
    const participantCount = participants.length;
    const datasetCount = project.stats?.datasets?.count || 0;
    const updatedLabel = formatProjectDate(project.update_date || project.create_date);
    const isPrivate = project.access === 'private';
    const accessLabel = isPrivate ? (project.listed ? 'Private · Listed' : 'Private') : 'Public';

    return (
        <Box
            component={Link}
            to={`/projects/${project._id}`}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                px: 1.5,
                pt: 1.5,
                pb: 2.5,
                minHeight: 140,
                borderRadius: 1,
                textDecoration: 'none',
                color: 'inherit',
                bgcolor: 'surfaceMuted',
                transition: 'background-color 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                    bgcolor: 'surfaceMutedHover',
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Avatar
                    src={project.avatar}
                    alt={project.name}
                    variant="rounded"
                    sx={[
                        {
                            width: 28,
                            height: 28,
                            fontSize: '0.875rem',
                            bgcolor: 'secondary.main',
                            color: 'secondary.contrastText',
                            flexShrink: 0,
                        },
                        (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                    ]}
                >
                    {(project.name || 'P').charAt(0).toUpperCase()}
                </Avatar>
                <Typography
                    variant="body2"
                    sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        lineHeight: 1.3,
                        wordBreak: 'break-word',
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    {project.name}
                </Typography>
                <Tooltip title={accessLabel} arrow placement="top">
                    <Box
                        component="span"
                        sx={{
                            display: 'inline-flex',
                            color: isPrivate ? 'grey.500' : 'blue.500',
                            flexShrink: 0,
                        }}
                        aria-label={accessLabel}
                    >
                        {isPrivate ? <LockIcon size={14} /> : <Globe size={14} />}
                    </Box>
                </Tooltip>
            </Box>

            <ProjectTaskStatusBar instances={project.stats?.instances} />

            <AvatarGroup users={participants} align="end" isLoading={isLoadingUsers} isError={isUsersError} />

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    mt: 'auto',
                    color: 'text.secondary',
                }}
            >
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                        <User size={13} />
                        <Typography variant="caption">{participantCount}</Typography>
                    </Box>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                        <BrainCog size={13} />
                        <Typography variant="caption">{datasetCount}</Typography>
                    </Box>
                </Box>
                {updatedLabel && (
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                        <Calendar size={13} />
                        <Typography className="line-clamp-1" variant="caption">
                            {updatedLabel}
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default CardProjectsListItem;
