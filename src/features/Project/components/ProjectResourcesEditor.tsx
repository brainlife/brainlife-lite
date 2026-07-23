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
        <Stack spacing={2}>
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
                    />
                )}
            />

            {selectedResources.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No private resources are enabled for this project yet.
                </Typography>
            ) : (
                <List disablePadding>
                    {selectedResources.map((resource) => {
                        const canRemove = canAdministerResource(resource, userId, isAmarettiAdmin);

                        return (
                            <ListItem
                                key={resource._id}
                                sx={{
                                    mb: 1,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    pr: canRemove ? 1 : 2,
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
                                        sx={{
                                            width: 32,
                                            height: 32,
                                            bgcolor: 'secondary.light',
                                            color: 'section.projects',
                                        }}
                                    >
                                        <Cloud size={16} />
                                    </Avatar>
                                </ListItemIcon>
                                <ListItemText
                                    primary={resource.name || 'Untitled resource'}
                                    secondary={
                                        resource.active === false ? (
                                            <Chip size="small" label="Inactive" sx={{ mt: 0.5, height: 20 }} />
                                        ) : undefined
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
