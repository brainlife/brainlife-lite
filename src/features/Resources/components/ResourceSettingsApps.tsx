import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import InputDebounced from '@/components/InputDebounced';
import { appQueries } from '@/hooks/appQueries';
import { IResource } from '@/models/Resource.model';
import {
    Autocomplete,
    Box,
    IconButton,
    InputAdornment,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type SyntheticEvent } from 'react';

type ResourceService = NonNullable<NonNullable<IResource['config']>['services']>[number];

function ResourceSettingsApps({
    draft,
    onUpdateConfig,
    onAddService,
    onRemoveService,
    onUpdateService,
}: {
    draft: IResource;
    onUpdateConfig: (updates: Partial<NonNullable<IResource['config']>>) => void;
    onAddService: (service?: Partial<ResourceService>) => void;
    onRemoveService: (index: number) => void;
    onUpdateService: (index: number, updates: Partial<ResourceService>) => void;
}) {
    const { data: apps } = useQuery(appQueries.list());
    const services = draft.config?.services ?? [];
    const isAwsBatch = draft.resource_type === 'aws_batch';
    const [addAppInputValue, setAddAppInputValue] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filteredServices = useMemo(() => {
        return (draft.config?.services ?? [])
            .map((service, index) => ({ service, index }))
            .filter(({ service }) => {
                if (!normalizedSearch) return true;

                const serviceName = service.name?.toLowerCase() ?? '';
                const score = service.score !== undefined ? `${service.score}` : '';

                return serviceName.includes(normalizedSearch) || score.includes(normalizedSearch);
            });
    }, [draft.config?.services, normalizedSearch]);

    const serviceNameOptions = useMemo(() => {
        if (!apps) return [];
        const names = apps.map((app) => app.github).filter((name): name is string => !!name && name.includes('/'));
        return [...new Set(names)].sort();
    }, [apps]);

    const availableAppOptions = useMemo(() => {
        const addedNames = new Set((draft.config?.services ?? []).map((service) => service.name).filter(Boolean));
        return serviceNameOptions.filter((name) => !addedNames.has(name));
    }, [draft.config?.services, serviceNameOptions]);

    const handleAddApp = (_: SyntheticEvent, value: string | null) => {
        if (!value) return;
        onAddService({ name: value, score: 10 });
        setAddAppInputValue('');
    };

    return (
        <EditFormSection
            title="Apps"
            description="Apps allowed to run on this resource. Amaretti uses this list to route jobs."
        >
            {isAwsBatch && (
                <EditFormField
                    label="Maximum waiting jobs"
                    helperText="Shared across all users. Counts queued and starting jobs, not running jobs. Leave blank for unlimited; set 0 to block new submissions. Existing AWS jobs are unaffected."
                >
                    <TextField
                        fullWidth
                        size="medium"
                        value={draft.config?.max_queued_jobs ?? ''}
                        placeholder="Unlimited"
                        onChange={(event) => {
                            const value = event.target.value;
                            if (value === '') {
                                onUpdateConfig({ max_queued_jobs: null });
                            } else if (/^\d+$/.test(value) && Number.isSafeInteger(Number(value))) {
                                onUpdateConfig({ max_queued_jobs: Number(value) });
                            }
                        }}
                        slotProps={{
                            htmlInput: { inputMode: 'numeric', 'aria-label': 'Maximum waiting jobs' },
                        }}
                    />
                </EditFormField>
            )}
            {!isAwsBatch && (
                <EditFormField
                    label="Resource Limits"
                    helperText="Maximum number of jobs that can run concurrently on this resource. Use a higher value (e.g. 10) for batch schedulers."
                >
                    <TextField
                        fullWidth
                        size="medium"
                        value={draft.config?.maxtask ?? ''}
                        onChange={(event) => onUpdateConfig({ maxtask: event.target.value })}
                        placeholder="100"
                        slotProps={{
                            input: {
                                startAdornment: <InputAdornment position="start">Max</InputAdornment>,
                            },
                        }}
                    />
                </EditFormField>
            )}

            <EditFormField
                label="Allowed Apps"
                showDivider={false}
                helperText="Only apps listed below will be submitted to this resource."
            >
                {services.length > 0 && (
                    <TableContainer
                        sx={{
                            mb: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            maxHeight: { xs: 300, md: 500, xl: 800 },
                            overflow: 'auto',
                        }}
                        className="sleek-scrollbar"
                    >
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ bgcolor: 'background.paper', py: 1, px: 1.5 }}>
                                        <InputDebounced
                                            fullWidth
                                            debounceMs={250}
                                            value={searchTerm}
                                            onDebouncedChange={setSearchTerm}
                                            placeholder="Filter apps..."
                                            size="small"
                                            slotProps={{
                                                input: {
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Search size={16} />
                                                        </InputAdornment>
                                                    ),
                                                },
                                            }}
                                        />
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{ display: 'block', mt: 0.75 }}
                                        >
                                            Showing {filteredServices.length} of {services.length}
                                        </Typography>
                                    </TableCell>
                                    <TableCell
                                        width={140}
                                        sx={{
                                            bgcolor: 'background.paper',
                                            py: 1,
                                            px: 1.5,
                                            verticalAlign: 'bottom',
                                        }}
                                    >
                                        <Typography variant="subtitle2" fontWeight={600}>
                                            Score
                                        </Typography>
                                    </TableCell>
                                    <TableCell width={56} sx={{ bgcolor: 'background.paper' }} />
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredServices.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3}>
                                            <Typography variant="body2" color="text.secondary">
                                                No matching apps.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredServices.map(({ service, index }) => (
                                        <TableRow key={`${service.name ?? 'service'}-${index}`} hover>
                                            <TableCell
                                                sx={{
                                                    fontFamily: 'monospace',
                                                    maxWidth: 0,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {service.name || 'Unnamed app'}
                                            </TableCell>
                                            <TableCell>
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={service.score ?? ''}
                                                    onChange={(event) =>
                                                        onUpdateService(index, {
                                                            score:
                                                                event.target.value === ''
                                                                    ? undefined
                                                                    : Number(event.target.value),
                                                        })
                                                    }
                                                    slotProps={{ htmlInput: { min: 0 } }}
                                                    sx={{ width: 100 }}
                                                />
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton
                                                    color="error"
                                                    size="small"
                                                    onClick={() => onRemoveService(index)}
                                                    aria-label={`Remove ${service.name || 'app'}`}
                                                >
                                                    <Trash2 size={18} />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                <Box sx={{ maxWidth: 280 }}>
                    <Autocomplete
                        size="small"
                        options={availableAppOptions}
                        value={null}
                        inputValue={addAppInputValue}
                        onInputChange={(_, newInputValue) => setAddAppInputValue(newInputValue)}
                        onChange={handleAddApp}
                        blurOnSelect
                        disabled={availableAppOptions.length === 0}
                        sx={{ maxWidth: 280 }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                size="small"
                                placeholder={
                                    availableAppOptions.length === 0 ? 'All apps added' : 'Add allowed apps...'
                                }
                                slotProps={{
                                    input: {
                                        ...params.InputProps,
                                        startAdornment: (
                                            <>
                                                <InputAdornment position="start" sx={{ mr: 0 }}>
                                                    <Plus size={16} />
                                                </InputAdornment>
                                                {params.InputProps.startAdornment}
                                            </>
                                        ),
                                    },
                                }}
                            />
                        )}
                    />
                </Box>
            </EditFormField>
        </EditFormSection>
    );
}

export default ResourceSettingsApps;
