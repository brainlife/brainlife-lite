import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import { FormLabel, TextField } from '@mui/material';
import { useId } from 'react';

function ResourceSettingsEnv({
    envsText,
    envsError,
    onEnvsTextChange,
}: {
    envsText: string;
    envsError: string | undefined;
    onEnvsTextChange: (text: string) => void;
}) {
    const envsId = useId();

    return (
        <EditFormSection
            title="Environment"
            description="Added to every job that runs on this resource."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <FormLabel htmlFor={envsId}>ENV</FormLabel>
                <TextField
                    id={envsId}
                    fullWidth
                    size="medium"
                    multiline
                    minRows={3}
                    value={envsText}
                    onChange={(event) => onEnvsTextChange(event.target.value)}
                    placeholder='{"FREESURFER_LICENSE": "<content>"}'
                    error={!!envsError}
                    helperText={envsError ?? 'JSON object of key/value pairs.'}
                />
            </PageSection>
        </EditFormSection>
    );
}

export default ResourceSettingsEnv;
