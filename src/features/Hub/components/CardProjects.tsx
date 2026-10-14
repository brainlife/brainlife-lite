import PageSection from '@/components/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { getChartColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { userQueries } from '@/hooks/userQueries';
import { ETaskStatus } from '@/models/Instance.model';
import { IProject, IProjectInstanceStat } from '@/models/Project.model';
import {
    Avatar,
    AvatarGroup,
    Box,
    InputAdornment,
    Paper,
    Skeleton,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { BrainCog, Calendar, Globe, LockIcon, Search, User } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const INSTANCE_STATUS_ORDER: (keyof IProjectInstanceStat)[] = ['finished', 'running', 'requested', 'stopped', 'failed'];
const MAX_VISIBLE_PARTICIPANTS = 5;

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

function getParticipantIds(project: IProject): string[] {
    const seen = new Set<string>();
    const ids: string[] = [];

    for (const id of [...(project.admins || []), ...(project.members || []), ...(project.guests || [])]) {
        const participantId = String(id);
        if (!participantId || seen.has(participantId)) continue;
        seen.add(participantId);
        ids.push(participantId);
    }

    return ids;
}

function ProjectUserAvatar({ userId }: { userId: string }) {
    const { data, isLoading } = useQuery(userQueries.detail(userId));
    const username = data?.username || data?.fullname || '';

    return (
        <Tooltip title={username} arrow placement="top">
            <Avatar
                src={data?.avatar}
                alt={username}
                sx={{ width: 24, height: 24, fontSize: '0.7rem', bgcolor: 'secondary.main', color: 'primary.main' }}
            >
                {isLoading ? null : (username || '?').charAt(0).toUpperCase()}
            </Avatar>
        </Tooltip>
    );
}

function ProjectTaskStatusBar({ instances }: { instances: IProjectInstanceStat | null | undefined }) {
    const segments = INSTANCE_STATUS_ORDER.map((status) => ({
        status,
        count: instances?.[status] || 0,
        color: getChartColorForTaskStatus(status as ETaskStatus),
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
                    overflow: 'hidden',
                    bgcolor: 'grey.300',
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

function CardProjects() {
    const { auth } = useAuth();
    const [search, setSearch] = useState('');
    const { data: userProjects, isLoading } = useQuery(
        projectQueries.list.userProjects(auth?.payload?.sub?.toString())
    );

    const projects = useMemo(() => {
        if (!userProjects) return [];

        const query = search.trim().toLowerCase();
        const all = [
            ...userProjects.iOwn,
            ...userProjects.adminOf,
            ...userProjects.memberOf,
            ...userProjects.guestOf,
        ].sort((left, right) => {
            const leftDate = new Date(left.update_date || left.create_date || '').valueOf();
            const rightDate = new Date(right.update_date || right.create_date || '').valueOf();
            return rightDate - leftDate;
        });

        if (!query) return all;
        return all.filter((project) => project.name?.toLowerCase().includes(query));
    }, [userProjects, search]);

    return (
        <PageSection
            title="Recent Projects"
            accent="projects"
            action={
                <TextField
                    size="small"
                    placeholder="Search projects..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    sx={{ minWidth: 180 }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            }
        >
            <Paper
                elevation={0}
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'repeat(auto-fill, minmax(160px, 1fr))',
                        md: 'repeat(auto-fill, minmax(200px, 1fr))',
                        lg: 'repeat(auto-fill, minmax(240px, 1fr))',
                    },
                    gap: 1.5,
                    overflowY: 'auto',
                    flex: 1,
                    minHeight: 0,
                    alignContent: 'start',
                    p: 2,
                    pl: 0,
                    borderRadius: 2,
                }}
                className="sleek-scrollbar"
            >
                {isLoading &&
                    [...Array(6)].map((_, idx) => (
                        <Skeleton
                            key={idx}
                            variant="rectangular"
                            height={148}
                            sx={{ borderRadius: 1, transform: 'none' }}
                        />
                    ))}

                {!isLoading && projects.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1 / -1', py: 2 }}>
                        {search.trim() ? 'No matching projects' : 'No projects found'}
                    </Typography>
                )}

                {projects.map((project) => {
                    const participantIds = getParticipantIds(project);
                    const participantCount = participantIds.length;
                    const datasetCount = project.stats?.datasets?.count || 0;
                    const updatedLabel = formatProjectDate(project.update_date || project.create_date);
                    const isPrivate = project.access === 'private';
                    const accessLabel = isPrivate ? (project.listed ? 'Private · Listed' : 'Private') : 'Public';

                    return (
                        <Box
                            key={project._id}
                            component={Link}
                            to={`/projects/${project._id}`}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1.25,
                                p: 2,
                                minHeight: 148,
                                borderRadius: 1,
                                textDecoration: 'none',
                                color: 'inherit',
                                bgcolor: 'surfaceMuted',
                                transition: 'background-color 0.15s ease, box-shadow 0.15s ease',
                                '&:hover': {
                                    bgcolor: 'grey.100',
                                },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                <Avatar
                                    src={project.avatar}
                                    alt={project.name}
                                    variant="rounded"
                                    sx={{
                                        width: 40,
                                        height: 40,
                                        fontSize: '1rem',
                                        bgcolor: 'secondary.main',
                                        color: 'primary.main',
                                        flexShrink: 0,
                                    }}
                                >
                                    {(project.name || 'P').charAt(0).toUpperCase()}
                                </Avatar>
                                <Typography
                                    variant="subtitle2"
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

                            {participantIds.length > 0 && (
                                <AvatarGroup
                                    max={MAX_VISIBLE_PARTICIPANTS}
                                    sx={{
                                        justifyContent: 'flex-end',
                                        '& .MuiAvatar-root': {
                                            width: 24,
                                            height: 24,
                                            fontSize: '0.7rem',
                                            borderWidth: 1,
                                        },
                                    }}
                                >
                                    {participantIds.map((userId) => (
                                        <ProjectUserAvatar key={userId} userId={userId} />
                                    ))}
                                </AvatarGroup>
                            )}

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
                                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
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
                                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                                        <Calendar size={13} />
                                        <Typography className="line-clamp-1" variant="caption">
                                            {updatedLabel}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    );
                })}
            </Paper>
        </PageSection>
    );
}

export default CardProjects;
