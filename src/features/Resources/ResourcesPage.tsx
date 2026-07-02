import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Alert, Box, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import PublicResourceListItem from './components/PublicResourceListItem';
import ResourcesPageSkeleton from './components/ResourcesPageSkeleton';
import { getPublicResources, RESOURCE_REGISTRATION_DOCS_URL } from './ResourcesPage.helpers';

function ResourcesPage() {
    const [nameSearch, setNameSearch] = useState('');
    const { data, isLoading, isError } = useQuery(resourceQueries.list());

    const publicResources = useMemo(() => getPublicResources(data?.resources), [data?.resources]);

    const filteredResources = useMemo(() => {
        const normalizedSearch = nameSearch.trim().toLowerCase();
        if (!normalizedSearch) return publicResources;

        return publicResources.filter((resource) => {
            const name = resource.name?.toLowerCase() ?? '';
            const description = resource.config?.desc?.toLowerCase() ?? '';
            return name.includes(normalizedSearch) || description.includes(normalizedSearch);
        });
    }, [nameSearch, publicResources]);

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Box sx={{ mb: 4 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 1,
                    }}
                >
                    <Typography variant="h5" color="primary.main" fontWeight={700}>
                        Public Resources
                    </Typography>
                </Box>
                <Stack spacing={1}>
                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                        Computing resources available to all Brainlife members. Apps run on these clusters and servers
                        when you submit processing jobs.
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        To register your own resources, see{' '}
                        <Link
                            href={RESOURCE_REGISTRATION_DOCS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 500 }}
                        >
                            Registering Resources
                            <ExternalLink size={14} />
                        </Link>
                        .
                    </Typography>
                </Stack>
            </Box>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    There was an error loading resources. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Stack spacing={3}>
                    <InputDebounced
                        fullWidth
                        debounceMs={250}
                        value={nameSearch}
                        onDebouncedChange={setNameSearch}
                        placeholder="Search by name or description..."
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

                    {isLoading && <ResourcesPageSkeleton />}

                    {!isLoading && filteredResources.length === 0 && (
                        <Alert severity="info">
                            {publicResources.length === 0
                                ? 'No public resources are available yet.'
                                : 'No resources match your search.'}
                        </Alert>
                    )}

                    {!isLoading && filteredResources.length > 0 && (
                        <Stack spacing={2}>
                            {filteredResources.map((resource) => (
                                <PublicResourceListItem key={resource._id} resource={resource} />
                            ))}
                        </Stack>
                    )}
                </Stack>
            )}
        </Box>
    );
}

export default ResourcesPage;
