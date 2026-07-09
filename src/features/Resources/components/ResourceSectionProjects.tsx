import PageSection from '@/components/PageSection';
import InputDebounced from '@/components/InputDebounced';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
import { IResource } from '@/models/Resource.model';
import {
    Alert,
    AlertTitle,
    Avatar,
    Box,
    Chip,
    InputAdornment,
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
import { ChevronRight, Folder, FolderKanban, Globe, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

function ResourceProjectListItem({ project }: { project: IProject }) {
    return (
        <ListItem
            disablePadding
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                '&:hover': { borderColor: 'section.resources' },
            }}
        >
            <ListItemButton component={RouterLink} to={`/projects/${project._id}/overview`} sx={{ py: 1, px: 1.5 }}>
                <ListItemIcon sx={{ minWidth: 44 }}>
                    <Avatar
                        variant="rounded"
                        sx={{ width: 32, height: 32, bgcolor: 'secondary.light', color: 'section.resources' }}
                    >
                        <Folder size={16} />
                    </Avatar>
                </ListItemIcon>
                <ListItemText
                    primary={project.name}
                    slotProps={{
                        primary: { variant: 'body2', fontWeight: 600, color: 'section.resources', noWrap: true },
                    }}
                />
                <ChevronRight size={16} style={{ opacity: 0.45, flexShrink: 0 }} />
            </ListItemButton>
        </ListItem>
    );
}

function ResourceSectionProjects({ resource }: { resource: IResource }) {
    const [searchTerm, setSearchTerm] = useState('');
    const enabledGroupIds = (resource.gids ?? []).filter((groupId) => groupId !== 1);
    const { data: projects, isLoading } = useQuery(projectQueries.byGroupIds.ids(enabledGroupIds));

    const privateGroupIds = useMemo(() => {
        if (!resource.gids) return [];
        return resource.gids.filter((groupId) => {
            if (groupId === 1) return false;
            return !(projects ?? []).some((project) => project.group_id === groupId);
        });
    }, [projects, resource.gids]);

    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filteredProjects = useMemo(() => {
        const projectList = projects ?? [];
        if (!normalizedSearch) return projectList;
        return projectList.filter((project) => (project.name ?? '').toLowerCase().includes(normalizedSearch));
    }, [normalizedSearch, projects]);

    const filteredPrivateGroupIds = useMemo(() => {
        if (!normalizedSearch) return privateGroupIds;
        return privateGroupIds.filter(
            (groupId) =>
                `private group ${groupId}`.includes(normalizedSearch) || `${groupId}`.includes(normalizedSearch)
        );
    }, [normalizedSearch, privateGroupIds]);

    const hasSearchableItems = (projects ?? []).length > 0 || privateGroupIds.length > 0;
    const hasSearchResults = filteredProjects.length > 0 || filteredPrivateGroupIds.length > 0;

    if (!resource.gids?.length) return null;

    return (
        <PageSection title="Projects" icon={<FolderKanban size={20} />} accent="resources">
            {resource.gids.includes(1) && (
                <Alert severity="success" icon={<Globe size={18} />} sx={{ mb: 2 }}>
                    <AlertTitle sx={{ fontWeight: 'bold', mb: 0.25 }}>Public Resource</AlertTitle>
                    All projects have access to this resource
                </Alert>
            )}

            {!isLoading && hasSearchableItems && (
                <InputDebounced
                    fullWidth
                    debounceMs={250}
                    value={searchTerm}
                    onDebouncedChange={setSearchTerm}
                    placeholder="Search projects or private groups..."
                    sx={{ mb: 2 }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={18} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            )}

            {isLoading && <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 1 }} />}

            {!isLoading && normalizedSearch && !hasSearchResults && (
                <Typography variant="body2" color="text.secondary">
                    No matching projects or private groups.
                </Typography>
            )}

            {!isLoading && filteredProjects.length > 0 && (
                <>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        This resource is enabled for jobs submitted to the following projects.
                    </Typography>
                    <List disablePadding sx={{ maxHeight: 300, overflow: 'auto' }} className="sleek-scrollbar">
                        {filteredProjects.map((project) => (
                            <Box key={project._id} sx={{ pb: 1, pr: 1 }}>
                                <ResourceProjectListItem project={project} />
                            </Box>
                        ))}
                    </List>
                </>
            )}

            {!isLoading && filteredPrivateGroupIds.length > 0 && (
                <Box sx={{ mt: filteredProjects.length > 0 ? 2 : 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        This resource is enabled on private projects you do not have access to.
                    </Typography>
                    <Stack
                        direction="row"
                        flexWrap="wrap"
                        gap={1}
                        sx={{ maxHeight: 200, overflow: 'auto' }}
                        className="sleek-scrollbar"
                    >
                        {filteredPrivateGroupIds.map((groupId) => (
                            <Chip key={groupId} size="small" label={`Private group ${groupId}`} variant="outlined" />
                        ))}
                    </Stack>
                </Box>
            )}
        </PageSection>
    );
}

export default ResourceSectionProjects;
