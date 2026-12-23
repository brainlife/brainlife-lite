import InputDebounced from '@/ui/InputDebounced';
import PageSection from '@/ui/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import {
    Avatar,
    Box,
    Chip,
    InputAdornment,
    Link,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
} from '@mui/material';
import { ChevronRight, Github, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

type ResourceService = NonNullable<NonNullable<IResource['config']>['services']>[number];
type ResourceServiceStats = NonNullable<NonNullable<IResource['stats']>['services']>[string];

// Same numbers as classic resource.vue: `stats.services[name].running` is the request count, and the success rate
// is finished / (finished + failed).
function getSuccessRate(stats: ResourceServiceStats | undefined): string | null {
    const finished = stats?.finished ?? 0;
    const failed = stats?.failed ?? 0;
    if (finished + failed === 0) return null;
    return `${((finished / (finished + failed)) * 100).toFixed(1)}%`;
}

function ResourceAppListItem({ service, stats }: { service: ResourceService; stats?: ResourceServiceStats }) {
    const successRate = getSuccessRate(stats);
    const serviceName = service.name ?? '';
    const githubUrl = serviceName ? `https://github.com/${serviceName}` : undefined;

    return (
        <ListItem
            disablePadding
            sx={{
                bgcolor: 'surfaceMuted',
                borderRadius: 1,
                overflow: 'hidden',
            }}
        >
            <ListItemButton
                component={githubUrl ? Link : 'div'}
                href={githubUrl}
                target={githubUrl ? '_blank' : undefined}
                rel={githubUrl ? 'noopener noreferrer' : undefined}
                disabled={!githubUrl}
                sx={{ py: 1, px: 1, minHeight: 0 }}
            >
                <ListItemIcon sx={{ minWidth: 28, display: { xs: 'none', xl: 'block' } }}>
                    <Avatar
                        variant="rounded"
                        sx={[
                            { width: 20, height: 20, bgcolor: 'secondary.light', color: 'primary.main' },
                            (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                        ]}
                    >
                        <Github size={12} />
                    </Avatar>
                </ListItemIcon>
                <ListItemText
                    primary={serviceName}
                    sx={{ my: 0 }}
                    slotProps={{
                        primary: { variant: 'body2', color: 'primary.main', noWrap: true },
                    }}
                />
                {stats?.running !== undefined && (
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 1, whiteSpace: 'nowrap' }}>
                        {stats.running} requests{successRate ? ` · ${successRate} success` : ''}
                    </Typography>
                )}
                {service.score !== undefined && (
                    <Chip
                        size="small"
                        label={
                            <>
                                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                                    Priority {service.score}
                                </Box>
                                <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                                    {service.score}
                                </Box>
                            </>
                        }
                        sx={{ borderRadius: '4px', mr: 0.5 }}
                    />
                )}
                <ChevronRight size={16} style={{ opacity: 0.45, flexShrink: 0 }} />
            </ListItemButton>
        </ListItem>
    );
}

function ResourceSectionApps({ resource }: { resource: IResource }) {
    const [searchTerm, setSearchTerm] = useState('');
    const services = useMemo(() => {
        const servicesByName = new Map<string, ResourceService>();

        (resource.config?.services ?? []).forEach((service, index) => {
            const normalizedName = service.name?.trim().toLowerCase();
            const key = normalizedName || `__unnamed_${index}`;
            const existing = servicesByName.get(key);

            if (!existing) {
                servicesByName.set(key, service);
                return;
            }

            const existingScore = existing.score ?? Number.NEGATIVE_INFINITY;
            const candidateScore = service.score ?? Number.NEGATIVE_INFINITY;
            if (candidateScore > existingScore) {
                servicesByName.set(key, service);
            }
        });

        return [...servicesByName.values()];
    }, [resource.config?.services]);

    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filteredServices = useMemo(() => {
        if (!normalizedSearch) return services;

        return services.filter((service) => {
            const serviceName = service.name?.toLowerCase() ?? '';
            const score = service.score !== undefined ? `${service.score}` : '';

            return serviceName.includes(normalizedSearch) || score.includes(normalizedSearch);
        });
    }, [normalizedSearch, services]);

    if (services.length === 0) {
        return (
            <PageSection title="Apps">
                <Typography variant="body2" color="text.secondary">
                    No apps are enabled on this resource.
                </Typography>
            </PageSection>
        );
    }

    return (
        <PageSection title={`Apps (${services.length})`}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Apps enabled to run on this resource.
            </Typography>
            <InputDebounced
                fullWidth
                size="small"
                debounceMs={250}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search apps..."
                sx={{ mb: 0.5 }}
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
            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                Showing {filteredServices.length} of {services.length}
            </Typography>

            {normalizedSearch && filteredServices.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No matching apps.
                </Typography>
            ) : (
                <List disablePadding sx={{ ...sleekScrollbarSx, maxHeight: 300, overflow: 'auto' }}>
                    {filteredServices.map((service) => (
                        <Box key={service.name ?? ''} sx={{ pb: 0.5 }}>
                            <ResourceAppListItem
                                service={service}
                                stats={resource.stats?.services?.[service.name ?? '']}
                            />
                        </Box>
                    ))}
                </List>
            )}
        </PageSection>
    );
}

export default ResourceSectionApps;
