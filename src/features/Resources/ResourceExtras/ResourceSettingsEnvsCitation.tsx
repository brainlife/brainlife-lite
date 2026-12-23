import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import { FormLabel, Link, TextField } from '@mui/material';
import { useId, useState } from 'react';
import { parseEnvs, stringifyEnvs } from './resourceEnvs.helpers';

// Environment variables and citation of a resource, as in the classic resource editor (resourceedit.vue "Citation"
// and "ENV"). The ENV text is kept locally so half-typed JSON is not lost; only valid JSON reaches the draft.
function ResourceSettingsEnvsCitation({
    draft,
    onUpdateField,
    onEnvsErrorChange,
}: {
    draft: IResource;
    onUpdateField: <K extends keyof IResource>(field: K, value: IResource[K]) => void;
    onEnvsErrorChange: (hasError: boolean) => void;
}) {
    const citationId = useId();
    const envsId = useId();
    const [envsText, setEnvsText] = useState(() => stringifyEnvs(draft.envs));
    const [envsError, setEnvsError] = useState<string | null>(null);

    const handleEnvsChange = (text: string) => {
        setEnvsText(text);
        const result = parseEnvs(text);
        if ('error' in result) {
            setEnvsError(result.error);
            onEnvsErrorChange(true);
            return;
        }
        setEnvsError(null);
        onEnvsErrorChange(false);
        onUpdateField('envs', result.envs);
    };

    return (
        <EditFormSection
            title="Citation and environment"
            description="How to acknowledge this resource, and variables passed to every job that runs on it."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <FormLabel htmlFor={citationId}>Citation</FormLabel>
                <TextField
                    id={citationId}
                    fullWidth
                    multiline
                    minRows={3}
                    value={draft.citation ?? ''}
                    onChange={(event) => onUpdateField('citation', event.target.value)}
                    helperText={
                        <>
                            Citation used to acknowledge the use of this resource, in{' '}
                            <Link href="http://www.bibtex.org/Format/" target="_blank" rel="noopener noreferrer">
                                bibtex
                            </Link>{' '}
                            format.
                        </>
                    }
                />
                <FormLabel htmlFor={envsId}>ENV</FormLabel>
                <TextField
                    id={envsId}
                    fullWidth
                    multiline
                    minRows={3}
                    value={envsText}
                    onChange={(event) => handleEnvsChange(event.target.value)}
                    error={envsError !== null}
                    placeholder='{"FREESURFER_LICENSE": "<content>"}'
                    slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: '0.8rem' } } }}
                    helperText={
                        envsError ?? 'JSON dictionary of key/value pairs injected into every job on this resource.'
                    }
                />
            </PageSection>
        </EditFormSection>
    );
}

export default ResourceSettingsEnvsCitation;
