import { useAuth } from '@/contexts/AuthContext';
import { isPublicResource, isResourceAdmin, isResourceOwner } from '@/features/Resources/ResourcesPage.helpers';
import { resourceQueries } from '@/hooks/resourceQueries';
import useUpdateResource from '@/hooks/useUpdateResource';
import { IResource } from '@/models/Resource.model';
import {
    Autocomplete,
    Avatar,
    Box,
    Chip,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Cloud, X } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';

function canAdministerResource(resource: IResource, userId: string | undefined, isAmarettiAdmin: boolean): boolean {
    return (
        !!resource._canedit || isAmarettiAdmin || isResourceOwner(resource, userId) || isResourceAdmin(resource, userId)
    );
}

function sortResourcesByName(resources: IResource[]): IResource[] {
    return [...resources].sort((left, right) =>
        (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
    );
}

function ProjectResourcesEditor({ projectGroupId }: { projectGroupId: number }) {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const userId = auth.payload.sub?.toString();
    const isAmarettiAdmin = auth.payload.scopes?.amaretti?.includes('admin') ?? false;
    const { data: allResourcesData, isLoading: isLoadingAllResources } = useQuery(resourceQueries.list());
    const { data: linkedResourcesData, isLoading: isLoadingLinkedResources } = useQuery(
        resourceQueries.resource.byProjectGroupId(projectGroupId)
    );
    const { mutateAsync: updateResource, isPending } = useUpdateResource();
    const [selectorValue, setSelectorValue] = useState<IResource | null>(null);

    const selectedResources = useMemo(() => {
        return sortResourcesByName(linkedResourcesData?.resources ?? []);
    }, [linkedResourcesData?.resources]);

    const selectedIds = useMemo(() => new Set(selectedResources.map((resource) => resource._id)), [selectedResources]);

    const selectableResources = useMemo(() => {
        return sortResourcesByName(
            (allResourcesData?.resources ?? [])
                .filter((resource) => !isPublicResource(resource))
                .filter((resource) => canAdministerResource(resource, userId, isAmarettiAdmin))
                .filter((resource) => !selectedIds.has(resource._id))
        );
    }, [allResourcesData?.resources, selectedIds, userId, isAmarettiAdmin]);

    const handleAddResource = async (resource: IResource) => {
        try {
            await updateResource({
                _id: resource._id,
                gids: [...(resource.gids ?? []), projectGroupId],
            });
            enqueueSnackbar({ variant: 'success', message: 'Resource added to this project' });
        } catch {
            enqueueSnackbar({ variant: 'error', message: 'There was an error adding this resource' });
        } finally {
            setSelectorValue(null);
        }
    };

    const handleRemoveResource = async (resource: IResource) => {
        if (!canAdministerResource(resource, userId, isAmarettiAdmin)) {
            enqueueSnackbar({
                variant: 'warning',
                message: 'You can only remove resources you own or administer',
            });
            return;
        }

        try {
            await updateResource({
                _id: resource._id,
                gids: (resource.gids ?? []).filter((groupId) => groupId !== projectGroupId),
            });
            enqueueSnackbar({ variant: 'success', message: 'Resource removed from this project' });
        } catch {
            enqueueSnackbar({ variant: 'error', message: 'There was an error removing this resource' });
        }
    };

    return (
        <Stack spacing={1.5}>
            <Autocomplete
                value={selectorValue}
                options={selectableResources}
                loading={isLoadingAllResources || isLoadingLinkedResources}
                disabled={isPending}
                isOptionEqualToValue={(option, value) => option._id === value._id}
                getOptionKey={(option) => option._id}
                getOptionLabel={(option) => option.name || 'Untitled resource'}
                onChange={(_, resource) => {
                    setSelectorValue(null);
                    if (resource) {
                        void handleAddResource(resource);
                    }
                }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder="Add a resource that can process this project"
                        helperText="Select a resource you own or administer. Changes are saved immediately."
                        size="medium"
                    />
                )}
            />

            {selectedResources.length === 0 ? (
                <Box
                    sx={{
                        p: 1.25,
                        border: '1px dashed',
                        borderColor: '#d7dee8',
                        borderRadius: 2,
                        bgcolor: '#fafbfd',
                    }}
                >
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#1d2d42' }}>
                        No private resources enabled yet
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.25, color: 'text.secondary' }}>
                        Add a resource above to let it run jobs for this project.
                    </Typography>
                </Box>
            ) : (
                <List disablePadding sx={{ display: 'grid', gap: 1 }}>
                    {selectedResources.map((resource) => {
                        const canRemove = canAdministerResource(resource, userId, isAmarettiAdmin);

                        return (
                            <ListItem
                                key={resource._id}
                                sx={{
                                    border: '1px solid',
                                    borderColor: '#e3e8ef',
                                    borderRadius: 2,
                                    pr: canRemove ? 1 : 2,
                                    py: 0.5,
                                    bgcolor: 'background.paper',
                                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                                }}
                                secondaryAction={
                                    canRemove ? (
                                        <IconButton
                                            edge="end"
                                            size="small"
                                            disabled={isPending}
                                            aria-label={`Remove ${resource.name || 'resource'}`}
                                            onClick={() => {
                                                void handleRemoveResource(resource);
                                            }}
                                        >
                                            <X size={16} />
                                        </IconButton>
                                    ) : undefined
                                }
                            >
                                <ListItemIcon sx={{ minWidth: 44 }}>
                                    <Avatar
                                        variant="rounded"
                                        src={resource.avatar || undefined}
                                        sx={[
                                            {
                                                width: 32,
                                                height: 32,
                                                bgcolor: 'secondary.light',
                                                color: 'primary.main',
                                            },
                                            (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                                        ]}
                                    >
                                        <Cloud size={16} />
                                    </Avatar>
                                </ListItemIcon>
                                <ListItemText
                                    primary={resource.name || 'Untitled resource'}
                                    secondary={
                                        <Box sx={{ mt: 0.5 }}>
                                            {resource.active === false ? (
                                                <Chip size="small" label="Inactive" sx={{ height: 20 }} />
                                            ) : (
                                                <Typography variant="caption" color="text.secondary">
                                                    Active and available for jobs
                                                </Typography>
                                            )}
                                        </Box>
                                    }
                                    slotProps={{
                                        primary: { variant: 'body2', fontWeight: 600 },
                                        secondary: { component: 'div' },
                                    }}
                                />
                            </ListItem>
                        );
                    })}
                </List>
            )}

            {selectedResources.some((resource) => !canAdministerResource(resource, userId, isAmarettiAdmin)) && (
                <Box>
                    <Typography variant="caption" color="text.secondary">
                        Resources without a remove button were enabled by someone else and can only be changed by a
                        resource owner or admin.
                    </Typography>
                </Box>
            )}
        </Stack>
    );
}

export default ProjectResourcesEditor;
