import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import { Box, Button, FormHelperText, FormLabel, Stack, TextField, Typography } from '@mui/material';
import { useId, useState } from 'react';

type EncCredentials = NonNullable<IResource['aws_config']>['enc_credentials'];

// AWS credentials are write-only, as in the classic resource editor (resourceedit.vue "AWS Credentials"): the API
// sends `true` when they are stored, and this screen never shows them. Only what the user types is shown back.
// amaretti stores the key ID and secret together, so a replacement needs both.
function ResourceSettingsAwsCredentials({
    credentials,
    onCredentialsChange,
}: {
    credentials: EncCredentials;
    onCredentialsChange: (credentials: EncCredentials) => void;
}) {
    const accessKeyId = useId();
    const secretAccessKeyId = useId();
    const [isReplacingSaved, setIsReplacingSaved] = useState(false);
    const typedCredentials = typeof credentials === 'object' ? credentials : { accessKeyId: '', secretAccessKey: '' };

    const handleCredentialFieldChange = (field: 'accessKeyId' | 'secretAccessKey', value: string) => {
        const nextCredentials = { ...typedCredentials, [field]: value.trim() };
        if (!nextCredentials.accessKeyId && !nextCredentials.secretAccessKey) {
            // Clearing both fields while replacing keeps the saved credentials, as `true` tells the API to.
            onCredentialsChange(isReplacingSaved ? true : undefined);
            return;
        }
        onCredentialsChange(nextCredentials);
    };

    const handleReplaceCancel = () => {
        setIsReplacingSaved(false);
        onCredentialsChange(true);
    };

    const isSaved = credentials === true && !isReplacingSaved;

    return (
        <EditFormSection
            title="AWS credentials"
            description="The access key brainlife uses to submit jobs to AWS Batch and read and write S3."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <Box>
                    <FormLabel htmlFor={isSaved ? undefined : accessKeyId}>Access key</FormLabel>
                    <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                        Stored encrypted and never shown. Leave blank to use the server&apos;s own AWS role.
                    </FormHelperText>
                </Box>
                {isSaved ? (
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Typography variant="body2">Saved</Typography>
                        <Button size="small" variant="outlined" onClick={() => setIsReplacingSaved(true)}>
                            Replace
                        </Button>
                    </Stack>
                ) : (
                    <Stack spacing={1.5} alignItems="flex-start">
                        <TextField
                            id={accessKeyId}
                            label="Access key ID"
                            fullWidth
                            value={typedCredentials.accessKeyId}
                            onChange={(event) => handleCredentialFieldChange('accessKeyId', event.target.value)}
                            placeholder="AKIA..."
                            autoComplete="off"
                            slotProps={{ htmlInput: { spellCheck: false } }}
                        />
                        <TextField
                            id={secretAccessKeyId}
                            label="Secret access key"
                            type="password"
                            fullWidth
                            value={typedCredentials.secretAccessKey}
                            onChange={(event) => handleCredentialFieldChange('secretAccessKey', event.target.value)}
                            autoComplete="new-password"
                        />
                        {isReplacingSaved && (
                            <Button size="small" onClick={handleReplaceCancel}>
                                Keep the saved credentials
                            </Button>
                        )}
                    </Stack>
                )}
            </PageSection>
        </EditFormSection>
    );
}

export default ResourceSettingsAwsCredentials;
