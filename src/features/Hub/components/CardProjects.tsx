import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import { useAuth } from '@/contexts/AuthContext';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import { getId } from '@/utils/common';
import {
    Avatar,
    Box,
    Chip,
    Divider,
    Icon,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Paper,
    Skeleton,
    Stack,
    Tooltip,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
    BrainCog,
    Calendar,
    FolderIcon,
    Globe,
    Hash,
    LayoutGrid,
    LockIcon,
    PersonStanding,
    Scale,
    Server,
    Workflow,
} from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const MAX_VISIBLE_DATATYPES = 4;
const MAX_VISIBLE_APPS = 3;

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

function CardProjects() {
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const { auth } = useAuth();
    const { data: userProjects, isLoading } = useQuery(
        projectQueries.list.userProjects(auth?.payload?.sub?.toString())
    );
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());

    const projects = useMemo(() => {
        if (!userProjects) return [];

        return [...userProjects.iOwn, ...userProjects.adminOf, ...userProjects.memberOf, ...userProjects.guestOf].sort(
            (left, right) => {
                const leftDate = new Date(left.update_date || left.create_date || '').valueOf();
                const rightDate = new Date(right.update_date || right.create_date || '').valueOf();
                return rightDate - leftDate;
            }
        );
    }, [userProjects]);

    const initialized = useRef(false);
    useEffect(() => {
        if (initialized.current || !projects.length) return;
        initialized.current = true;
        setSelectedProject(projects[0]);
    }, [projects]);

    const subjectCount = selectedProject?.stats?.datasets?.subject_count || 0;
    const dataObjectCount = selectedProject?.stats?.datasets?.count || 0;
    const dataObjectSize = selectedProject?.stats?.datasets?.size || 0;
    const rulesCount = (selectedProject?.stats?.rules?.active || 0) + (selectedProject?.stats?.rules?.inactive || 0);
    const agreementCount = selectedProject?.agreements?.length || 0;
    const canUsePublicResources = !selectedProject?.noPublicResource;
    const isPrivate = selectedProject?.access === 'private';
    const createdLabel = formatProjectDate(selectedProject?.create_date);
    const updatedLabel = formatProjectDate(selectedProject?.update_date);

    const datatypes = useMemo(() => {
        const resolvedById = new Map<string, IDataType>();
        const stats = selectedProject?.stats?.datasets;

        (stats?.datatypes_detail || []).forEach((detail) => {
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

        (stats?.datatypes || []).forEach((datatypeId) => {
            if (!datatypeId || resolvedById.has(datatypeId)) return;
            const fromMap = datatypesMap?.get(datatypeId)?.datatype;
            if (fromMap) resolvedById.set(datatypeId, fromMap);
        });

        return Array.from(resolvedById.values()).sort((left, right) =>
            (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
        );
    }, [selectedProject?.stats?.datasets, datatypesMap]);

    const apps = useMemo(() => {
        const labelsById = new Map<string, string>();

        (selectedProject?.stats?.apps || []).forEach((entry) => {
            const appId = getId(entry.app) || entry.task?._id || entry._id;
            if (!appId || labelsById.has(appId)) return;

            const appName =
                (typeof entry.app === 'object' && entry.app?.name) || entry.task?.name || `App ${appId.slice(-6)}`;
            labelsById.set(appId, appName);
        });

        return Array.from(labelsById.values()).sort((left, right) =>
            left.localeCompare(right, undefined, { sensitivity: 'base' })
        );
    }, [selectedProject?.stats?.apps]);

    const visibleDatatypes = datatypes.slice(0, MAX_VISIBLE_DATATYPES);
    const hiddenDatatypeCount = Math.max(0, datatypes.length - MAX_VISIBLE_DATATYPES);
    const visibleApps = apps.slice(0, MAX_VISIBLE_APPS);
    const hiddenAppCount = Math.max(0, apps.length - MAX_VISIBLE_APPS);

    return (
        <Paper
            sx={{
                padding: '1rem',
                borderTop: '4px solid',
                borderTopColor: 'primary.main',
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={{
                        marginRight: '8px',
                        bgcolor: 'secondary.light',
                        padding: '4px',
                        borderRadius: '4px',
                    }}
                >
                    <FolderIcon size={20} />
                </Icon>
                <Typography variant="h6">Projects</Typography>
            </Box>
            <Divider />
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '240px 1fr', overflow: 'hidden', height: '100%' }}>
                    <List
                        disablePadding
                        sx={{ overflowY: 'auto', borderRight: '1px solid', borderColor: 'divider' }}
                        className="sleek-scrollbar"
                    >
                        {isLoading && (
                            <>
                                {[...Array(10)].map((_, idx) => (
                                    <ListItem disablePadding key={idx}>
                                        <Skeleton
                                            sx={{
                                                transformOrigin: '0 0',
                                                transform: 'none',
                                                mb: 1,
                                                mr: 1,
                                                p: 1,
                                                boxSizing: 'border-box',
                                            }}
                                            variant="rectangular"
                                            width="100%"
                                            height={40}
                                        />
                                    </ListItem>
                                ))}
                            </>
                        )}
                        {projects.map((project) => (
                            <ListItem disablePadding key={project._id}>
                                <ListItemButton
                                    onClick={() => setSelectedProject(project)}
                                    selected={selectedProject?._id === project._id}
                                    sx={{ gap: 1, py: 1, px: 1 }}
                                >
                                    <Avatar
                                        src={project.avatar}
                                        alt={project.name}
                                        variant="rounded"
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            fontSize: '0.75rem',
                                            bgcolor: 'secondary.main',
                                            color: 'primary.main',
                                            flexShrink: 0,
                                        }}
                                    >
                                        {(project.name || 'P').charAt(0).toUpperCase()}
                                    </Avatar>
                                    <ListItemText
                                        primary={
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    minWidth: 0,
                                                }}
                                                noWrap
                                            >
                                                {project.access === 'public' ? (
                                                    <Globe size={12} style={{ marginRight: '4px', flexShrink: 0 }} />
                                                ) : (
                                                    <LockIcon size={12} style={{ marginRight: '4px', flexShrink: 0 }} />
                                                )}
                                                <Box
                                                    component="span"
                                                    sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
                                                >
                                                    {project.name}
                                                </Box>
                                            </Typography>
                                        }
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                    <Box
                        sx={{
                            overflowY: 'auto',
                            padding: '1rem',
                        }}
                        className="sleek-scrollbar"
                    >
                        {selectedProject && (
                            <Stack spacing={1.5}>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                                    <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                alignItems: 'flex-start',
                                                justifyContent: 'space-between',
                                                gap: 1,
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                                {createdLabel && (
                                                    <MetaStat
                                                        icon={<Calendar size={13} />}
                                                        label={`Created ${createdLabel}`}
                                                        dense
                                                    />
                                                )}
                                                {updatedLabel && (
                                                    <MetaStat
                                                        icon={<Calendar size={13} />}
                                                        label={`Updated ${updatedLabel}`}
                                                        dense
                                                    />
                                                )}
                                            </Box>

                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {isPrivate ? (
                                                    <Chip
                                                        icon={<LockIcon size={12} />}
                                                        label={selectedProject.listed ? 'Private · Listed' : 'Private'}
                                                        size="small"
                                                        sx={{ p: 1 }}
                                                        variant="outlined"
                                                    />
                                                ) : (
                                                    <Chip
                                                        icon={<Globe size={12} />}
                                                        label="Public"
                                                        size="small"
                                                        sx={{ p: 1 }}
                                                        color="primary"
                                                        variant="outlined"
                                                    />
                                                )}
                                                {agreementCount > 0 && (
                                                    <Chip
                                                        icon={<Scale size={12} />}
                                                        label={
                                                            agreementCount === 1
                                                                ? '1 data agreement'
                                                                : `${agreementCount} data agreements`
                                                        }
                                                        size="small"
                                                        sx={{ p: 1 }}
                                                        color="warning"
                                                        variant="outlined"
                                                    />
                                                )}
                                                <Chip
                                                    icon={<Server size={12} />}
                                                    label={
                                                        canUsePublicResources
                                                            ? 'Public resources'
                                                            : 'No public resources'
                                                    }
                                                    size="small"
                                                    sx={{ p: 1 }}
                                                    color={canUsePublicResources ? 'success' : 'default'}
                                                    variant="outlined"
                                                />
                                            </Box>
                                        </Box>

                                        <Typography
                                            component={Link}
                                            to={`/projects/${selectedProject._id}`}
                                            variant="h6"
                                            sx={{
                                                cursor: 'pointer',
                                                color: 'primary.main',
                                                textDecoration: 'underline',
                                                wordBreak: 'break-word',
                                                ':hover': { textDecoration: 'underline' },
                                            }}
                                        >
                                            {selectedProject.name}
                                        </Typography>

                                        {selectedProject.desc && (
                                            <ExpandableText
                                                variant="body2"
                                                noOfLines={2}
                                                sx={{ wordBreak: 'break-word', color: 'text.secondary' }}
                                            >
                                                {selectedProject.desc}
                                            </ExpandableText>
                                        )}

                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                            <MetaStat
                                                icon={<PersonStanding size={15} />}
                                                label={`${subjectCount} subjects`}
                                            />
                                            <MetaStat
                                                icon={<BrainCog size={15} />}
                                                label={`${dataObjectCount} data objects${
                                                    dataObjectSize ? ` · ${prettyBytes(dataObjectSize)}` : ''
                                                }`}
                                            />
                                            <MetaStat icon={<Workflow size={15} />} label={`${rulesCount} rules`} />
                                            {selectedProject.group_id != null && (
                                                <MetaStat
                                                    icon={<Hash size={15} />}
                                                    label={`Group ${selectedProject.group_id}`}
                                                />
                                            )}
                                        </Box>
                                    </Stack>
                                </Box>

                                {(datatypes.length > 0 || apps.length > 0) && (
                                    <Stack
                                        spacing={0.75}
                                        sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1.5 }}
                                    >
                                        {datatypes.length > 0 && (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{
                                                        mr: 0.5,
                                                        fontSize: '13px',
                                                        textTransform: 'uppercase',
                                                        minWidth: 80,
                                                    }}
                                                >
                                                    Datatypes
                                                </Typography>
                                                {visibleDatatypes.map((datatype) => (
                                                    <Datatype
                                                        key={datatype._id}
                                                        name={datatype.name || datatype._id || 'Datatype'}
                                                        datatypeTags={[]}
                                                        annotations={[]}
                                                        displayMode="single-line-all"
                                                        size="md"
                                                        useShortName
                                                    />
                                                ))}
                                                {hiddenDatatypeCount > 0 && (
                                                    <Typography
                                                        sx={{ fontSize: '13px' }}
                                                        variant="caption"
                                                        color="text.secondary"
                                                    >
                                                        +{hiddenDatatypeCount} more
                                                    </Typography>
                                                )}
                                            </Box>
                                        )}

                                        {apps.length > 0 && (
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexWrap: 'wrap',
                                                    alignItems: 'center',
                                                    gap: 0.75,
                                                }}
                                            >
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{ textTransform: 'uppercase', minWidth: 80 }}
                                                >
                                                    Apps
                                                </Typography>
                                                {visibleApps.map((appName) => (
                                                    <Chip
                                                        key={appName}
                                                        label={appName}
                                                        size="small"
                                                        variant="outlined"
                                                        icon={<LayoutGrid size={10} />}
                                                    />
                                                ))}
                                                {hiddenAppCount > 0 && (
                                                    <Tooltip title={apps.slice(MAX_VISIBLE_APPS).join(', ')}>
                                                        <Typography variant="caption" color="text.secondary">
                                                            +{hiddenAppCount} more
                                                        </Typography>
                                                    </Tooltip>
                                                )}
                                            </Box>
                                        )}
                                    </Stack>
                                )}

                                {selectedProject.admins.length > 0 && (
                                    <Box>
                                        <Typography variant="body2" color="text.secondary" mb={0.5}>
                                            Admins
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                                            {selectedProject.admins.map((admin) => (
                                                <AvatarProfileProjectUser
                                                    key={admin}
                                                    userId={admin}
                                                    displayName="default"
                                                />
                                            ))}
                                        </Box>
                                    </Box>
                                )}
                            </Stack>
                        )}
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
}

function MetaStat({ icon, label, dense = false }: { icon: ReactNode; label: string; dense?: boolean }) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                color: 'text.secondary',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', opacity: 0.85 }}>{icon}</Box>
            <Typography variant={dense ? 'caption' : 'body2'} sx={{ fontSize: dense ? '0.75rem' : '0.8125rem' }}>
                {label}
            </Typography>
        </Box>
    );
}

export default CardProjects;
