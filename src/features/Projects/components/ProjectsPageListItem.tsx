import { legacyBrainlifeStringToColor } from '@/components/DatatypeChakra';
import DonutChart, { IDonutChartSegment } from '@/components/DonutChart';
import { useAuth } from '@/contexts/AuthContext';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { getChartColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { IDataType } from '@/models/App.model';
import { ETaskStatus } from '@/models/Instance.model';
import { getId } from '@/utils/common';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { IProject, IProjectInstanceStat } from '@models/Project.model';
import { Avatar, Box, Chip, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
    BrainCog,
    Calendar,
    Crown,
    Globe,
    Hash,
    LockIcon,
    PersonStanding,
    Scale,
    Server,
    Shield,
    UserRound,
    Users,
    Workflow,
} from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo, ReactElement, ReactNode, useMemo } from 'react';
import { Link } from 'react-router-dom';

/** Two rows of compact tags in each side cell. */
const MAX_VISIBLE_DATATYPES = 4;
const MAX_VISIBLE_APPS = 2;

const sideTagSx = {
    height: 20,
    maxWidth: 140,
    borderRadius: '6px',
    fontSize: '0.6875rem',
    fontWeight: 400,
    '& .MuiChip-label': {
        px: 0.75,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
} as const;

type ProjectMembershipRole = 'owner' | 'admin' | 'member' | 'guest';

const MEMBERSHIP_ROLE_META: Record<ProjectMembershipRole, { label: string; icon: ReactElement }> = {
    owner: { label: 'Owner', icon: <Crown size={12} /> },
    admin: { label: 'Admin', icon: <Shield size={12} /> },
    member: { label: 'Member', icon: <Users size={12} /> },
    guest: { label: 'Guest', icon: <UserRound size={12} /> },
};

function getProjectMembershipRole(project: IProject, userSub: string | undefined): ProjectMembershipRole | null {
    if (!userSub) return null;
    if (project.user_id === userSub) return 'owner';
    if (project.admins?.includes(userSub)) return 'admin';
    if (project.members?.includes(userSub)) return 'member';
    if (project.guests?.includes(userSub)) return 'guest';
    return null;
}

const statusChipSx = {
    borderRadius: '12px',
    height: 20,
    fontSize: '0.6875rem',
    px: 0.5,
} as const;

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

function ProjectsPageListItem(project: IProject) {
    const { name, desc, avatar, stats, access, listed, _id, agreements, noPublicResource, update_date, group_id } =
        project;

    const { auth } = useAuth();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());

    const subjectCount = stats?.datasets?.subject_count || 0;
    const dataObjectCount = stats?.datasets?.count || 0;
    const dataObjectSize = stats?.datasets?.size || 0;
    const rulesCount = (stats?.rules?.active || 0) + (stats?.rules?.inactive || 0);
    const agreementCount = agreements?.length || 0;
    const canUsePublicResources = !noPublicResource;
    const isPrivate = access === 'private';
    const updatedLabel = formatProjectDate(update_date);
    const membershipRole = getProjectMembershipRole(project, auth.payload.sub?.toString());
    const membershipMeta = membershipRole ? MEMBERSHIP_ROLE_META[membershipRole] : null;

    const datatypes = useMemo(() => {
        const resolvedById = new Map<string, IDataType>();

        (stats?.datasets?.datatypes_detail || []).forEach((detail) => {
            const datatypeId = typeof detail.type === 'string' ? detail.type : detail.type?._id;
            if (!datatypeId || resolvedById.has(datatypeId)) return;

            const fromMap = datatypesMap?.get(datatypeId)?.datatype;
            if (fromMap) {
                resolvedById.set(datatypeId, fromMap);
                return;
            }

            if (typeof detail.type === 'object' && detail.type?.name) {
                resolvedById.set(datatypeId, detail.type as IDataType);
            }
        });

        (stats?.datasets?.datatypes || []).forEach((datatypeId) => {
            if (!datatypeId || resolvedById.has(datatypeId)) return;
            const fromMap = datatypesMap?.get(datatypeId)?.datatype;
            if (fromMap) resolvedById.set(datatypeId, fromMap);
        });

        return Array.from(resolvedById.values()).sort((left, right) =>
            (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
        );
    }, [stats?.datasets?.datatypes, stats?.datasets?.datatypes_detail, datatypesMap]);

    const apps = useMemo(() => {
        const labelsById = new Map<string, string>();

        (stats?.apps || []).forEach((entry) => {
            const appId = getId(entry.app) || entry.task?._id || entry._id;
            if (!appId || labelsById.has(appId)) return;

            const appName =
                (typeof entry.app === 'object' && entry.app?.name) || entry.task?.name || `App ${appId.slice(-6)}`;
            labelsById.set(appId, appName);
        });

        return Array.from(labelsById.values()).sort((left, right) =>
            left.localeCompare(right, undefined, { sensitivity: 'base' })
        );
    }, [stats?.apps]);

    const statuses: IDonutChartSegment[] = useMemo(() => {
        return (Object.entries(stats?.instances || {}) as [keyof IProjectInstanceStat, number][])
            .filter(([, value]) => value > 0)
            .map(([key, value]) => ({
                label: key.charAt(0).toUpperCase() + key.slice(1),
                color: getChartColorForTaskStatus(key as ETaskStatus),
                value,
            }));
    }, [stats?.instances]);

    const visibleDatatypes = datatypes.slice(0, MAX_VISIBLE_DATATYPES);
    const hiddenDatatypeCount = Math.max(0, datatypes.length - MAX_VISIBLE_DATATYPES);
    const visibleApps = apps.slice(0, MAX_VISIBLE_APPS);
    const hiddenAppCount = Math.max(0, apps.length - MAX_VISIBLE_APPS);

    return (
        <Paper
            elevation={0}
            variant="outlined"
            component={Link}
            to={`/projects/${_id}`}
            sx={{
                textDecoration: 'none',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'stretch',
                flexDirection: { xs: 'column', md: 'row' },
                maxWidth: '100%',
                '&:hover': {
                    borderColor: 'section.projects',
                    bgcolor: 'action.hover',
                },
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                    px: 1.5,
                    py: 1.25,
                    flex: 1,
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        position: 'relative',
                        width: 56,
                        height: 56,
                        flexShrink: 0,
                        mt: 0.25,
                        '& .apexcharts-canvas': {
                            margin: '0 !important',
                        },
                    }}
                >
                    <DonutChart width="56px" height="56px" segments={statuses} />
                    <Avatar
                        src={avatar}
                        alt={name}
                        variant="circular"
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            m: 'auto',
                            width: 40,
                            height: 40,
                            bgcolor: 'secondary.main',
                            color: 'section.projects',
                            zIndex: 0,
                            fontWeight: 600,
                            fontSize: '0.875rem',
                        }}
                    >
                        {(name || 'P').charAt(0).toUpperCase()}
                    </Avatar>
                </Box>

                <Stack spacing={0.35} sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            fontSize: '0.9375rem',
                            fontWeight: 600,
                            lineHeight: 1.25,
                            color: 'section.projects',
                            wordBreak: 'break-word',
                            minWidth: 0,
                        }}
                    >
                        {name}
                    </Typography>

                    {desc && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                fontSize: '0.8125rem',
                                lineHeight: 1.35,
                                display: '-webkit-box',
                                WebkitLineClamp: 1,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                wordBreak: 'break-word',
                            }}
                        >
                            {desc}
                        </Typography>
                    )}

                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 1.25,
                            color: 'text.secondary',
                        }}
                    >
                        <MetaStat icon={<PersonStanding size={13} />} label={`${subjectCount} subjects`} />
                        <MetaStat
                            icon={<BrainCog size={13} />}
                            label={`${dataObjectCount} data objects${
                                dataObjectSize ? ` · ${prettyBytes(dataObjectSize)}` : ''
                            }`}
                        />
                        <MetaStat icon={<Workflow size={13} />} label={`${rulesCount} rules`} />
                        {group_id != null && <MetaStat icon={<Hash size={13} />} label={`Group ${group_id}`} />}
                        {updatedLabel && <MetaStat icon={<Calendar size={13} />} label={`Updated ${updatedLabel}`} />}
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, pt: 0.75 }}>
                        {membershipMeta && (
                            <Chip
                                icon={membershipMeta.icon}
                                label={membershipMeta.label}
                                size="small"
                                color="primary"
                                variant="filled"
                                sx={statusChipSx}
                            />
                        )}
                        {isPrivate ? (
                            <Chip
                                icon={<LockIcon size={12} />}
                                label={listed ? 'Private · Listed' : 'Private'}
                                size="small"
                                variant="outlined"
                                sx={statusChipSx}
                            />
                        ) : (
                            <Chip
                                icon={<Globe size={12} />}
                                label="Public"
                                size="small"
                                color="primary"
                                variant="outlined"
                                sx={statusChipSx}
                            />
                        )}
                        {agreementCount > 0 && (
                            <Chip
                                icon={<Scale size={12} />}
                                label={agreementCount === 1 ? '1 data agreement' : `${agreementCount} data agreements`}
                                size="small"
                                color="warning"
                                variant="outlined"
                                sx={statusChipSx}
                            />
                        )}
                        <Chip
                            icon={<Server size={12} />}
                            label={canUsePublicResources ? 'Public resources' : 'No public resources'}
                            size="small"
                            color={canUsePublicResources ? 'success' : 'default'}
                            variant="outlined"
                            sx={statusChipSx}
                        />
                    </Box>
                </Stack>
            </Box>

            <SideCell>
                {visibleDatatypes.map((datatype) => {
                    const label = formatDatatypeToShortName(datatype.name || datatype._id || 'Datatype');
                    const color = legacyBrainlifeStringToColor(datatype.name || '');
                    return (
                        <Chip
                            key={datatype._id}
                            label={label}
                            size="small"
                            variant="outlined"
                            title={datatype.name}
                            sx={{
                                ...sideTagSx,
                                color,
                                borderColor: color,
                                bgcolor: 'background.paper',
                            }}
                        />
                    );
                })}
                {hiddenDatatypeCount > 0 && (
                    <Tooltip
                        title={datatypes
                            .slice(MAX_VISIBLE_DATATYPES)
                            .map((datatype) => datatype.name || datatype._id)
                            .join(', ')}
                    >
                        <Chip label={`+${hiddenDatatypeCount}`} size="small" variant="outlined" sx={sideTagSx} />
                    </Tooltip>
                )}
            </SideCell>

            <SideCell>
                {visibleApps.map((appName) => (
                    <Chip
                        key={appName}
                        label={appName}
                        size="small"
                        variant="outlined"
                        title={appName}
                        sx={{
                            ...sideTagSx,
                            color: 'text.secondary',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                        }}
                    />
                ))}
                {hiddenAppCount > 0 && (
                    <Tooltip title={apps.slice(MAX_VISIBLE_APPS).join(', ')}>
                        <Chip label={`+${hiddenAppCount}`} size="small" variant="outlined" sx={sideTagSx} />
                    </Tooltip>
                )}
            </SideCell>
        </Paper>
    );
}

function SideCell({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'center',
                alignItems: 'center',
                alignSelf: 'stretch',
                gap: 0.5,
                pl: { xs: 1.5, md: 2.5 },
                pr: 1.5,
                py: 1.25,
                width: { xs: '100%', md: 176 },
                flexShrink: 0,
                overflow: 'hidden',
            }}
        >
            {children}
        </Box>
    );
}

function MetaStat({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                color: 'text.secondary',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', opacity: 0.85 }}>{icon}</Box>
            <Typography variant="caption" sx={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
                {label}
            </Typography>
        </Box>
    );
}

const Memoized = memo(ProjectsPageListItem);

export default Memoized;
