import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { appQueries } from '@/domains/app/appQueries';
import { IResource } from '@/domains/resource/Resource.model';
import { Autocomplete, InputAdornment, Stack, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useMemo, useState, type SyntheticEvent } from 'react';
import ResourceSettingsAppsList from './ResourceSettingsAppsList';

const REPOSITORY_NAME_PATTERN = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;
const INVALID_NAME_MESSAGE = 'Use the GitHub repository name, owner/repo';
const DUPLICATE_NAME_MESSAGE = 'Already allowed';
const ADD_HINT = 'Type a GitHub repository (owner/repo) to allow an App that is not registered yet.';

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
    const [addAppError, setAddAppError] = useState<string | null>(null);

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
        const name = value?.trim();
        if (!name) return;
        if (!REPOSITORY_NAME_PATTERN.test(name)) {
            setAddAppError(INVALID_NAME_MESSAGE);
            return;
        }
        if (services.some((service) => service.name === name)) {
            setAddAppError(DUPLICATE_NAME_MESSAGE);
            return;
        }
        onAddService({ name, score: 10 });
        setAddAppError(null);
        setAddAppInputValue('');
    };

    return (
        <>
            <EditFormSection
                title={isAwsBatch ? 'Maximum waiting jobs' : 'Resource limits'}
                description={
                    isAwsBatch
                        ? 'Shared across all users. Counts queued and starting jobs, not running jobs. Leave blank for unlimited; set 0 to block new submissions. Existing AWS jobs are unaffected.'
                        : 'Maximum number of jobs that can run concurrently on this resource. Use a higher value (e.g. 10) for batch schedulers.'
                }
                showDivider={false}
            >
                <PageSection>
                    {isAwsBatch ? (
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
                    ) : (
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
                    )}
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Allowed apps"
                description="Only apps listed here are submitted to this resource. Amaretti uses this list to route jobs."
                showDivider={false}
            >
                <PageSection>
                    <Stack spacing={2}>
                        {services.length > 0 && (
                            <ResourceSettingsAppsList
                                services={services}
                                onUpdateService={onUpdateService}
                                onRemoveService={onRemoveService}
                            />
                        )}

                        <Autocomplete
                            size="small"
                            options={availableAppOptions}
                            value={null}
                            inputValue={addAppInputValue}
                            onInputChange={(_, newInputValue) => {
                                setAddAppInputValue(newInputValue);
                                setAddAppError(null);
                            }}
                            onChange={handleAddApp}
                            freeSolo
                            blurOnSelect
                            sx={{ maxWidth: 280 }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    size="small"
                                    error={!!addAppError}
                                    helperText={addAppError ?? ADD_HINT}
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
                    </Stack>
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default ResourceSettingsApps;
