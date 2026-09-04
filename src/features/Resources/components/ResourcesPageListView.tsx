import { IResource } from '@/models/Resource.model';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import ResourcesPageListItem from './ResourcesPageListItem';

const stickySectionHeaderSx = {
    position: 'sticky',
    top: 0,
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    py: 1.5,
    mb: 2,
    bgcolor: 'background.default',
    borderBottom: 1,
    borderColor: 'divider',
} as const;

type ResourceListViewProps = {
    title?: string;
    icon?: ReactNode;
    resources: IResource[];
    filteredResources: IResource[];
    searchTerm: string;
    emptyMessage: string;
    description?: string;
};

function ResourcesPageListView({
    title,
    icon,
    resources,
    filteredResources,
    searchTerm,
    emptyMessage,
    description,
}: ResourceListViewProps) {
    const visibleCount = searchTerm === '' ? resources.length : filteredResources.length;
    const isEmpty = visibleCount === 0;
    const hasHeader = Boolean(title);

    return (
        <Box component="section" sx={{ mb: hasHeader ? 4 : 0 }}>
            {hasHeader && (
                <Box sx={stickySectionHeaderSx}>
                    {icon && <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>{icon}</Box>}
                    <Typography
                        variant="subtitle2"
                        color="section.resources"
                        sx={{ flexGrow: 1, letterSpacing: 0.6, textTransform: 'uppercase' }}
                    >
                        {title} ({visibleCount})
                    </Typography>
                    {description && (
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                            {description}
                        </Typography>
                    )}
                </Box>
            )}
            {isEmpty && (
                <Typography color="section.resources" variant="body2" sx={{ py: 1 }}>
                    {searchTerm === '' ? emptyMessage : 'No resources found.'}
                </Typography>
            )}
            <Stack spacing={2}>
                {filteredResources.map((resource) => (
                    <ResourcesPageListItem key={resource._id} resource={resource} />
                ))}
            </Stack>
        </Box>
    );
}

export default ResourcesPageListView;
