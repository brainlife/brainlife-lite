import { legacyBrainlifeStringToColor } from '@/domains/datatype/Datatype.helpers';
import { CHIP_STYLES } from '@/domains/datatype/DatatypeNext';
import DatatypeOutlineChip from '@/domains/datatype/DatatypeOutlineChip';
import DonutChart, { IDonutChartSegment } from '@/components/DonutChart';
import PageSectionListItem from '@/components/Layout/PageSectionListItem';
import OverflowItems from '@/components/OverflowItems';
import { useAuth } from '@/app/AuthContext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { getChartColorForTaskStatus } from '@/domains/task/useTaskStatusColor';
import { IDataType } from '@/domains/app/App.model';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { getId } from '@/lib/common';
import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';
import { IProject, IProjectInstanceStat } from '@/domains/project/Project.model';
import { Avatar, Box, Chip, Stack, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
    BrainCog,
    Calendar,
    Crown,
    Folder,
    Globe,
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

const appChipSx = {
    height: 20,
    maxWidth: 'min(140px, 100%)',
    minWidth: 0,
    boxSizing: 'border-box',
    overflow: 'hidden',
    borderRadius: '6px',
    typography: 'caption',
    color: 'text.secondary',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    '& .MuiChip-label': {
        display: 'block',
        minWidth: 0,
        px: 0.7,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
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
    typography: 'caption',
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

function ProjectListItem({ height, ...project }: IProject & { height?: number }) {
    const { name, desc, avatar, stats, access, listed, _id, agreements, noPublicResource, update_date } = project;

    const { auth } = useAuth();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const isNarrowWindow = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true });
    const isMediumOrSmaller = useMediaQuery((theme) => theme.breakpoints.down('lg'), { noSsr: true });
    const chipOrientation = isNarrowWindow ? 'horizontal' : 'vertical';

    const subjectCount = stats?.datasets?.subject_count || 0;
    const dataObjectCount = stats?.datasets?.count || 0;
    const dataObjectSize = stats?.datasets?.size || 0;
    const rulesCount = (stats?.rules?.active || 0) + (stats?.rules?.inactive || 0);
    const agreementCount = agreements?.length || 0;
    const canUsePublicResources = !noPublicResource;
    const isPrivate = access === 'private';
    const accessLabel = isPrivate ? (listed ? 'Private · Listed' : 'Private') : 'Public';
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

    return (
        <PageSectionListItem
            to={_id ? `/projects/${_id}` : undefined}
            sx={
                height == null
                    ? undefined
                    : {
                          height,
                          boxSizing: 'border-box',
                      }
            }
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    flexDirection: { xs: 'column', md: 'row' },
                    minWidth: 0,
                    minHeight: 0,
                    height: height == null ? undefined : '100%',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: { xs: 'stretch', sm: 'flex-start' },
                        gap: 1.5,
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <Box
                        sx={{
                            position: 'relative',
                            width: 80,
                            height: 80,
                            flexShrink: 0,
                            alignSelf: { xs: 'center', sm: 'auto' },
                            mt: 0.25,
                            '& .apexcharts-canvas': {
                                margin: '0 !important',
                            },
                        }}
                    >
                        <DonutChart width="80px" height="80px" segments={statuses} />
                        <Avatar
                            src={avatar || undefined}
                            alt={name}
                            variant="circular"
                            sx={[
                                {
                                    position: 'absolute',
                                    inset: 0,
                                    m: 'auto',
                                    width: 55,
                                    height: 55,
                                    bgcolor: 'background',
                                    color: 'secondary.contrastText',
                                    zIndex: 0,
                                    fontWeight: 600,
                                    fontSize: '0.875rem',
                                },
                            ]}
                        >
                            <Folder size={24} />
                        </Avatar>
                    </Box>

                    <Stack
                        spacing={0.35}
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            mb: { xs: 1, md: 0 },
                            alignItems: { xs: 'center', sm: 'stretch' },
                            textAlign: { xs: 'center', sm: 'left' },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, minWidth: 0 }}>
                            <Tooltip title={accessLabel} arrow placement="top">
                                <Box
                                    component="span"
                                    aria-label={accessLabel}
                                    sx={{
                                        display: 'inline-flex',
                                        flexShrink: 0,
                                        mt: '2px',
                                        color: isPrivate ? 'text.secondary' : 'primary.main',
                                    }}
                                >
                                    {isPrivate ? <LockIcon size={14} /> : <Globe size={14} />}
                                </Box>
                            </Tooltip>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: 'primary.main',
                                    wordBreak: 'break-word',
                                    minWidth: 0,
                                    textAlign: 'left',
                                }}
                                className="line-clamp-1"
                            >
                                {name}
                            </Typography>
                        </Box>

                        {desc && (
                            <Typography variant="caption" color="text.secondary" className="line-clamp-1">
                                {desc}
                            </Typography>
                        )}

                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.25,
                                color: 'text.secondary',
                                flexWrap: 'nowrap',
                                minWidth: 0,
                            }}
                        >
                            <MetaStat
                                icon={<PersonStanding size={13} />}
                                label={isMediumOrSmaller ? `${subjectCount}` : `${subjectCount} subjects`}
                            />
                            <MetaStat
                                icon={<BrainCog size={13} />}
                                label={
                                    isMediumOrSmaller
                                        ? dataObjectSize
                                            ? `${dataObjectCount} (${prettyBytes(dataObjectSize)})`
                                            : `${dataObjectCount}`
                                        : `${dataObjectCount} data objects${
                                              dataObjectSize ? ` (${prettyBytes(dataObjectSize)})` : ''
                                          }`
                                }
                            />
                            <MetaStat
                                icon={<Workflow size={13} />}
                                label={isMediumOrSmaller ? `${rulesCount}` : `${rulesCount} rules`}
                            />
                            {updatedLabel && (
                                <MetaStat
                                    icon={<Calendar size={13} />}
                                    label={isMediumOrSmaller ? updatedLabel : `Updated ${updatedLabel}`}
                                />
                            )}
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: { xs: 'center', sm: 'flex-start' },
                                gap: 0.5,
                                pt: 0.75,
                            }}
                        >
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
                            {agreementCount > 0 && (
                                <Chip
                                    icon={<Scale size={12} />}
                                    label={
                                        agreementCount === 1 ? '1 data agreement' : `${agreementCount} data agreements`
                                    }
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

                <SideCell label="Datatypes" isEmpty={datatypes.length === 0}>
                    <OverflowItems
                        items={datatypes}
                        orientation={chipOrientation}
                        gap={0.4}
                        getItemKey={(datatype, index) => datatype._id || `${datatype.name ?? 'datatype'}-${index}`}
                        getHiddenTitle={(hiddenDatatypes) =>
                            hiddenDatatypes
                                .map((datatype) =>
                                    formatDatatypeToShortName(datatype.name || datatype._id || 'Datatype')
                                )
                                .join(', ')
                        }
                        renderItem={(datatype) => (
                            <DatatypeOutlineChip
                                label={formatDatatypeToShortName(datatype.name || datatype._id || 'Datatype')}
                                color={legacyBrainlifeStringToColor(datatype.name || '')}
                                title={datatype.name}
                                chipStyle={CHIP_STYLES.sm}
                            />
                        )}
                    />
                </SideCell>

                <SideCell label="Apps" isEmpty={apps.length === 0}>
                    <OverflowItems
                        items={apps}
                        orientation={chipOrientation}
                        gap={0.4}
                        getItemKey={(appName, index) => `${appName}-${index}`}
                        getHiddenTitle={(hiddenApps) => hiddenApps.join(', ')}
                        renderItem={(appName) => (
                            <Chip label={appName} size="small" variant="outlined" title={appName} sx={appChipSx} />
                        )}
                    />
                </SideCell>
            </Box>
        </PageSectionListItem>
    );
}

function SideCell({ label, isEmpty, children }: { label: string; isEmpty: boolean; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                alignItems: { xs: 'center', md: 'stretch' },
                alignSelf: 'stretch',
                gap: 0.4,
                px: { xs: 0, md: 1 },
                pl: { xs: 0, sm: 8, md: 1 },
                width: { xs: '100%', md: 120, lg: 150 },
                height: { xs: 'auto', md: '100%' },
                flexShrink: 0,
                minWidth: 0,
                minHeight: 0,
                overflow: 'hidden',
            }}
        >
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                    display: { xs: 'inline', md: 'none' },
                    typography: 'caption',
                    textTransform: 'uppercase',
                    flexShrink: 0,
                    minWidth: 64,
                }}
            >
                {isEmpty ? `No ${label}` : label}
            </Typography>
            <Box sx={{ display: 'flex', flex: 1, minWidth: 0, minHeight: 0, width: '100%', height: '100%' }}>
                {children}
            </Box>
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
                minWidth: 0,
                flex: '0 1 auto',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, opacity: 0.85 }}>{icon}</Box>
            <Typography variant="data" title={label} sx={{ lineHeight: 1.2, minWidth: 0 }}>
                {label}
            </Typography>
        </Box>
    );
}

const Memoized = memo(ProjectListItem);

export default Memoized;
