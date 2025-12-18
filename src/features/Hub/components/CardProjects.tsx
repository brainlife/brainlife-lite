import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import ExpandableText from '@/components/ExpandableText';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Chip,
    Divider,
    Icon,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    ListSubheader,
    Paper,
    Skeleton,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FolderIcon, Globe, LockIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

function CardProjects() {
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const { auth } = useAuth();
    const { data: userProjects, isLoading } = useQuery(
        projectQueries.list.userProjects(auth?.payload?.sub?.toString())
    );

    const initialized = useRef(false);
    useEffect(() => {
        if (initialized.current || userProjects === undefined) return;
        initialized.current = true;
        if (userProjects?.owns[0]) setSelectedProject(userProjects?.owns[0]);
        else if (userProjects?.memberOf[0]) setSelectedProject(userProjects?.memberOf[0]);
        else if (userProjects?.guestOf[0]) setSelectedProject(userProjects?.guestOf[0]);
    }, [userProjects]);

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
                <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', overflow: 'hidden', height: '100%' }}>
                    <List
                        disablePadding
                        sx={{ overflowY: 'auto', borderRight: '1px solid', borderColor: 'divider' }}
                        className="sleek-scrollbar"
                    >
                        <ListSubheader sx={{ lineHeight: 'normal', py: 2 }}>My Projects</ListSubheader>
                        {isLoading && (
                            <>
                                {[...Array(10)].map((i, idx) => (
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
                        {userProjects?.owns.map((project) => (
                            <ListItem disablePadding key={project._id}>
                                <ListItemButton
                                    onClick={() => setSelectedProject(project)}
                                    selected={selectedProject?._id === project._id}
                                >
                                    <ListItemText
                                        primary={
                                            <>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    {project.access === 'public' ? (
                                                        <Globe size={12} style={{ marginRight: '4px' }} />
                                                    ) : (
                                                        <LockIcon size={12} style={{ marginRight: '4px' }} />
                                                    )}
                                                    {project.name}
                                                </Typography>
                                            </>
                                        }
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                        <ListSubheader sx={{ lineHeight: 'normal', py: 2 }}>Projects I'm a Member of</ListSubheader>
                        {userProjects?.memberOf.length === 0 && (
                            <ListItem disablePadding sx={{ px: 2 }}>
                                <ListItemText
                                    primary={
                                        <Typography variant="body2" sx={{ color: 'warning.dark', fontSize: '12px' }}>
                                            You are not a member of any projects
                                        </Typography>
                                    }
                                />
                            </ListItem>
                        )}
                        {userProjects?.memberOf.map((project) => (
                            <ListItem disablePadding key={project._id}>
                                <ListItemButton
                                    onClick={() => setSelectedProject(project)}
                                    selected={selectedProject?._id === project._id}
                                >
                                    <ListItemText
                                        primary={
                                            <>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    {project.access === 'public' ? (
                                                        <Globe size={12} style={{ marginRight: '4px' }} />
                                                    ) : (
                                                        <LockIcon size={12} style={{ marginRight: '4px' }} />
                                                    )}
                                                    {project.name}
                                                </Typography>
                                            </>
                                        }
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                        <ListSubheader sx={{ lineHeight: 'normal', py: 2 }}>Projects I'm a Guest of</ListSubheader>
                        {userProjects?.guestOf.length === 0 && (
                            <ListItem disablePadding sx={{ px: 2 }}>
                                <ListItemText
                                    primary={
                                        <Typography variant="body2" sx={{ color: 'warning.dark', fontSize: '12px' }}>
                                            You are not a guest of any projects
                                        </Typography>
                                    }
                                />
                            </ListItem>
                        )}
                        {userProjects?.guestOf.map((project) => (
                            <ListItem disablePadding key={project._id}>
                                <ListItemButton
                                    onClick={() => setSelectedProject(project)}
                                    selected={selectedProject?._id === project._id}
                                >
                                    <ListItemText
                                        primary={
                                            <>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    {project.access === 'public' ? (
                                                        <Globe size={12} style={{ marginRight: '4px' }} />
                                                    ) : (
                                                        <LockIcon size={12} style={{ marginRight: '4px' }} />
                                                    )}
                                                    {project.name}
                                                </Typography>
                                            </>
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
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            <Typography variant="caption" color="text.secondary" noWrap>
                                Updated {new Date(selectedProject?.update_date || '').toLocaleDateString()}
                            </Typography>
                            <Typography
                                component={Link}
                                to={`/projects/${selectedProject?._id}`}
                                variant="h6"
                                mr={2}
                                sx={{
                                    cursor: 'pointer',
                                    display: 'inline-block',
                                    color: 'primary.main',
                                    textDecoration: 'none',
                                    ':hover': {
                                        textDecoration: 'underline',
                                    },
                                }}
                            >
                                {selectedProject?.name}
                            </Typography>

                            <ExpandableText
                                variant="body1"
                                noOfLines={2}
                                sx={{ wordBreak: 'break-word', color: 'grey' }}
                            >
                                {selectedProject?.desc}
                            </ExpandableText>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }} my={1}>
                                <Typography variant="body2">
                                    {selectedProject?.stats?.datasets.count || 0} Data Objects
                                </Typography>
                                <Typography variant="body2">
                                    {selectedProject?.stats?.datasets.subject_count || 0} Subjects
                                </Typography>
                            </Box>
                            <Box my={1}>
                                <Chip
                                    size="small"
                                    label={selectedProject?.access}
                                    sx={{ textTransform: 'capitalize' }}
                                    icon={
                                        selectedProject?.access === 'public' ? (
                                            <Globe size={16} />
                                        ) : (
                                            <LockIcon size={16} style={{ marginLeft: '4px' }} />
                                        )
                                    }
                                    color="primary"
                                    variant={selectedProject?.access === 'public' ? 'filled' : 'outlined'}
                                />
                            </Box>
                            <Box>
                                <Typography variant="body1" mt={1}>
                                    Admins
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                                    {selectedProject?.admins.map((admin) => (
                                        <AvatarProfileProjectUser key={admin} userId={admin} showUsername={true} />
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
}

export default CardProjects;
