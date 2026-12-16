import PageSection from '@/ui/Layout/PageSection';
import { useAuth } from '@/app/AuthContext';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { IProject } from '@/domains/project/Project.model';
import {
    Alert,
    Avatar,
    Box,
    Chip,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Cloud, Globe, Lock } from 'lucide-react';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function ProjectSectionResources({ project }: { project: IProject }) {
    const { auth } = useAuth();
    const isAuthenticated = !!auth.payload.sub;
    const usesPublicResources = !project.noPublicResource;
    const { data, isLoading, isError } = useQuery({
        ...resourceQueries.list(),
        enabled: isAuthenticated,
    });

    const privateResources = useMemo(() => {
        const groupId = project.group_id;
        if (!groupId || !data?.resources) return [];
        return data.resources.filter((resource) => (resource.gids ?? []).includes(groupId));
    }, [data?.resources, project.group_id]);

    return (
        <PageSection title="Resources">
            <Stack spacing={2}>
                <Alert
                    severity={usesPublicResources ? 'success' : 'warning'}
                    icon={usesPublicResources ? <Globe size={18} /> : <Lock size={18} />}
                    sx={{ py: 0.5 }}
                >
                    <Typography variant="body2" fontWeight={600}>
                        {usesPublicResources ? 'Using public resources' : 'Not using public resources'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {usesPublicResources
                            ? 'Jobs in this project can run on public (shared) computing resources.'
                            : 'Jobs in this project cannot use public computing resources.'}
                    </Typography>
                </Alert>

                <Box>
                    <Typography variant="subtitle2" color="primary">
                        Private resources
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }} gutterBottom>
                        {privateResources.length > 0
                            ? 'Jobs in this project can run on the following private resources:'
                            : 'No private resources are enabled for this project.'}
                    </Typography>

                    {!isAuthenticated && (
                        <Typography variant="body2" color="text.secondary">
                            Sign in to see private resources enabled for this project.
                        </Typography>
                    )}

                    {isAuthenticated && isLoading && (
                        <Skeleton variant="rectangular" height={72} sx={{ borderRadius: 1 }} />
                    )}

                    {isAuthenticated && isError && (
                        <Typography variant="body2" color="error">
                            There was an error loading resources.
                        </Typography>
                    )}

                    {isAuthenticated && !isLoading && !isError && privateResources.length > 0 && (
                        <List disablePadding sx={{ ...sleekScrollbarSx, maxHeight: 260, overflow: 'auto' }}>
                            {privateResources.map((resource) => (
                                <ListItem
                                    key={resource._id}
                                    disablePadding
                                    sx={{
                                        mb: 1,
                                        bgcolor: 'surfaceMuted',
                                        borderRadius: 1,
                                        overflow: 'hidden',
                                        '&:hover': { bgcolor: 'surfaceMutedHover' },
                                    }}
                                >
                                    <ListItemButton
                                        component={RouterLink}
                                        to={`/resources/${resource._id}`}
                                        sx={{ p: 1 }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 44 }}>
                                            <Avatar
                                                variant="rounded"
                                                src={resource.avatar || undefined}
                                                sx={[
                                                    {
                                                        width: 32,
                                                        height: 32,
                                                        bgcolor: 'secondary.main',
                                                        color: 'secondary.contrastText',
                                                    },
                                                    (theme) =>
                                                        theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                                                ]}
                                            >
                                                <Cloud size={16} />
                                            </Avatar>
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={resource.name}
                                            secondary={
                                                resource.active === false ? (
                                                    <Chip size="small" label="Inactive" sx={{ mt: 0.5, height: 20 }} />
                                                ) : undefined
                                            }
                                            slotProps={{
                                                primary: {
                                                    component: 'span',
                                                    variant: 'body2',
                                                    fontWeight: 600,
                                                    color: 'primary.main',
                                                    noWrap: true,
                                                },
                                                secondary: {
                                                    component: 'div',
                                                },
                                            }}
                                        />
                                        <ChevronRight size={16} style={{ opacity: 0.45, flexShrink: 0 }} />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Box>
            </Stack>
        </PageSection>
    );
}

export default ProjectSectionResources;
