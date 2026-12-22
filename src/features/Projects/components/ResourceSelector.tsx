import { useAuth } from '@/app/AuthContext';
import {
    getAdministratedResources,
    getMyResources,
    getPublicResources,
    getSharedResources,
    isResourceAdmin,
    isResourceOwner,
} from '@/domains/resource/Resource.helpers';
import { isPublicResource } from '@/domains/resource/Resource.helpers';
import { IResource } from '@/domains/resource/Resource.model';
import { Autocomplete, Box, Chip, Stack, TextField, Typography } from '@mui/material';
import { useMemo } from 'react';
import { lineClampSx } from '@/ui/sx.helpers';
import type { AutocompleteOptionProps } from '@/ui/autocompleteOption';

function getResourceLabel(resource: IResource): string {
    return resource.name || resource._id || 'Unknown resource';
}

function getResourceGroupLabel(resource: IResource, userId: string | undefined): string {
    if (isPublicResource(resource)) return 'Public';
    if (isResourceOwner(resource, userId)) return 'Owned';
    if (isResourceAdmin(resource, userId)) return 'Administrated';
    return 'Shared';
}

function ResourceSelector({
    options,
    value,
    isLoading = false,
    onChange,
    label = 'Resources',
    size = 'medium',
    limitTags,
}: {
    options: IResource[];
    value: IResource[];
    isLoading?: boolean;
    onChange: (resources: IResource[]) => void;
    label?: string;
    size?: 'small' | 'medium';
    limitTags?: number;
}) {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const orderedOptions = useMemo(() => {
        const resourcesById = new Map<string, IResource>();
        [
            ...getMyResources(options, userId),
            ...getAdministratedResources(options, userId),
            ...getSharedResources(options, userId),
            ...getPublicResources(options),
        ].forEach((resource) => {
            if (resource._id) resourcesById.set(resource._id, resource);
        });
        return Array.from(resourcesById.values());
    }, [options, userId]);

    return (
        <Autocomplete
            multiple
            size={size}
            limitTags={limitTags}
            loading={isLoading}
            options={orderedOptions}
            value={value}
            onChange={(_, resources) => onChange(resources)}
            getOptionLabel={getResourceLabel}
            getOptionKey={(option) => option._id}
            isOptionEqualToValue={(option, selected) => option._id === selected._id}
            filterOptions={(filterableOptions, { inputValue }) => {
                const query = inputValue.trim().toLowerCase();
                if (!query) return filterableOptions;

                return filterableOptions.filter((resource) => {
                    const searchableText = `${resource.name?.toLowerCase() ?? ''}${resource.config?.desc?.toLowerCase() ?? ''}`;
                    return searchableText.includes(query);
                });
            }}
            renderValue={(selectedResources, getItemProps) =>
                selectedResources.map((resource, index) => (
                    <Chip
                        {...getItemProps({ index })}
                        key={resource._id}
                        size="small"
                        label={getResourceLabel(resource)}
                    />
                ))
            }
            renderOption={(props: AutocompleteOptionProps, resource) => {
                const { key, ...optionProps } = props;
                return (
                    <Box key={key} component="li" {...optionProps} width="100%" minWidth={0}>
                        <Stack width="100%" py={0.5} minWidth={0} sx={{ fontSize: '12px' }}>
                            <Stack direction="row" alignItems="center" gap={1} minWidth={0} mb={0.25}>
                                <Chip
                                    label={getResourceGroupLabel(resource, userId)}
                                    size="small"
                                    variant="outlined"
                                    color="secondary"
                                />
                                <Typography sx={{ fontSize: 'inherit' }} variant="body2" noWrap>
                                    {getResourceLabel(resource)}
                                </Typography>
                            </Stack>
                            {resource.config?.desc && (
                                <Typography
                                    sx={{ fontSize: 'inherit', ...lineClampSx(2) }}
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    {resource.config.desc}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                );
            }}
            renderInput={(params) => <TextField {...params} label={label} placeholder="Filter..." />}
        />
    );
}

export default ResourceSelector;
