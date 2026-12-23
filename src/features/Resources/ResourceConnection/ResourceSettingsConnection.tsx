import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import { FormLabel, TextField } from '@mui/material';
import { useId } from 'react';
import ResourceSettingsSshKey from './ResourceSettingsSshKey';

type ResourceConfig = NonNullable<IResource['config']>;

// Login node and SSH key of an SSH resource, as in the classic resource editor (resourceedit.vue "Login Node" and
// "SSH Key"). Saved with the rest of the settings form.
function ResourceSettingsConnection({
    config,
    onUpdateConfig,
}: {
    config: ResourceConfig;
    onUpdateConfig: (updates: Partial<ResourceConfig>) => void;
}) {
    const usernameId = useId();
    const hostnameId = useId();
    const ioHostnameId = useId();
    const workdirId = useId();

    return (
        <>
            <EditFormSection
                title="Connection"
                description="The login node brainlife uses to reach this resource over SSH."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={hostnameId} required>
                        Hostname
                    </FormLabel>
                    <TextField
                        id={hostnameId}
                        fullWidth
                        value={config.hostname ?? ''}
                        onChange={(event) => onUpdateConfig({ hostname: event.target.value.trim() })}
                        placeholder="login.cluster.example.edu"
                        helperText="Login node used to access this resource."
                    />
                    <FormLabel htmlFor={usernameId} required>
                        Username
                    </FormLabel>
                    <TextField
                        id={usernameId}
                        fullWidth
                        value={config.username ?? ''}
                        onChange={(event) => onUpdateConfig({ username: event.target.value.trim() })}
                        placeholder="brlife"
                    />
                    <FormLabel htmlFor={workdirId} required>
                        Workdir
                    </FormLabel>
                    <TextField
                        id={workdirId}
                        fullWidth
                        value={config.workdir ?? ''}
                        onChange={(event) => onUpdateConfig({ workdir: event.target.value.trim() })}
                        placeholder="/scratch/brlife/workdir"
                        helperText="Shared directory to host instance and task directories."
                    />
                    <FormLabel htmlFor={ioHostnameId}>I/O hostname</FormLabel>
                    <TextField
                        id={ioHostnameId}
                        fullWidth
                        value={config.io_hostname ?? ''}
                        onChange={(event) => onUpdateConfig({ io_hostname: event.target.value })}
                        placeholder="data.cluster.example.edu"
                        helperText="Optional hostname used to transfer data in and out of this resource."
                    />
                </PageSection>
            </EditFormSection>

            <ResourceSettingsSshKey config={config} onUpdateConfig={onUpdateConfig} />
        </>
    );
}

export default ResourceSettingsConnection;
