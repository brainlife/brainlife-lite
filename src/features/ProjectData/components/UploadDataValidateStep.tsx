import { Alert, LinearProgress, Stack, Typography } from '@mui/material';
import { UploadStage } from '../hooks/useUploadDataObject';

function UploadDataValidateStep({
    stage,
    errors,
    datatypeName,
    subject,
}: {
    stage: UploadStage;
    errors: string[];
    datatypeName: string;
    subject: string;
}) {
    return (
        <Stack spacing={2}>
            {stage === 'editing' && (
                <Typography>
                    Ready to upload {datatypeName} for subject {subject}.
                </Typography>
            )}
            {stage === 'validating' && (
                <>
                    <Typography>Validating and registering the data…</Typography>
                    <LinearProgress />
                </>
            )}
            {stage === 'failed' &&
                errors.map((message) => (
                    <Alert severity="error" key={message}>
                        {message}
                    </Alert>
                ))}
            {stage === 'done' && <Alert severity="success">Data object registered. Opening it…</Alert>}
        </Stack>
    );
}

export default UploadDataValidateStep;
