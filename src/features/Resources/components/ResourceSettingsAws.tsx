import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import { awsBatchQueries } from '@/hooks/awsBatchQueries';
import { IResource, IResourceAwsConfig } from '@/models/Resource.model';
import {
    Button,
    FormHelperText,
    FormLabel,
    List,
    ListItemButton,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useSnackbar } from 'notistack';
import { Fragment, useId, useState } from 'react';
import { ResourceEditApi } from '../hooks/useResourceEdit';

type TextConfigField = {
    field: keyof Pick<
        IResourceAwsConfig,
        | 'region'
        | 'batch_queue'
        | 's3_bucket'
        | 'log_group'
        | 'batch_compute_environment'
        | 'job_role_arn'
        | 'execution_role_arn'
    >;
    label: string;
    placeholder: string;
    helperText?: string;
    required?: boolean;
};

const CONFIG_FIELDS_BEFORE_JOB_DEFINITION: TextConfigField[] = [
    {
        field: 'region',
        label: 'AWS region',
        placeholder: 'us-east-1',
        helperText: 'AWS region where your Batch resources are deployed.',
        required: true,
    },
    {
        field: 'batch_queue',
        label: 'Job queue',
        placeholder: 'brainlife-queue',
        helperText: 'Name of the AWS Batch job queue.',
        required: true,
    },
    {
        field: 's3_bucket',
        label: 'S3 bucket',
        placeholder: 'my-brainlife-bucket',
        helperText: 'Bucket where task outputs are written and archived datasets live.',
        required: true,
    },
    {
        field: 'log_group',
        label: 'CloudWatch log group',
        placeholder: '/aws/batch/job',
        helperText: 'Log group for job logs. If blank, it is inferred from the job definition name.',
    },
];

const CONFIG_FIELDS_AFTER_JOB_DEFINITION: TextConfigField[] = [
    {
        field: 'batch_compute_environment',
        label: 'Compute environment',
        placeholder: 'brainlife-ce',
        helperText: 'Optional. Only displayed in the resource detail view.',
    },
    { field: 'job_role_arn', label: 'Job role ARN', placeholder: 'arn:aws:iam::...' },
    { field: 'execution_role_arn', label: 'Execution role ARN', placeholder: 'arn:aws:iam::...' },
];

const DEFAULT_FIELDS = [
    { field: 'default_vcpus', label: 'Default vCPUs', min: 1 },
    { field: 'default_memory', label: 'Default memory (MiB)', min: 512 },
    { field: 'default_timeout', label: 'Default timeout (seconds)', min: 60 },
] as const;

function ResourceSettingsAws({
    draft,
    awsCredentials,
    onUpdateAwsConfig,
    onAwsCredentialsReplaceStart,
    onAwsCredentialsReplaceCancel,
    onAwsCredentialsChange,
}: {
    draft: IResource;
    awsCredentials: ResourceEditApi['awsCredentials'];
    onUpdateAwsConfig: ResourceEditApi['updateAwsConfig'];
    onAwsCredentialsReplaceStart: () => void;
    onAwsCredentialsReplaceCancel: () => void;
    onAwsCredentialsChange: ResourceEditApi['updateAwsCredentials'];
}) {
    const { enqueueSnackbar } = useSnackbar();
    const idPrefix = useId();
    const [jobDefinitionNames, setJobDefinitionNames] = useState<string[]>([]);
    const { refetch: fetchJobDefinitions, isFetching: isLoadingJobDefinitions } = useQuery(
        awsBatchQueries.jobDefinitions(draft._id)
    );
    const awsConfig = draft.aws_config;
    const hasSavedCredentials = awsConfig?.enc_credentials === true;
    const isEnteringCredentials = !hasSavedCredentials || awsCredentials.isReplacing;

    const handleJobDefinitionBrowse = async () => {
        const { data, error } = await fetchJobDefinitions();
        if (error) {
            const apiMessage = isAxiosError(error) ? error.response?.data?.message : undefined;
            enqueueSnackbar({ variant: 'error', message: apiMessage ?? 'Failed to load job definitions' });
            return;
        }
        if (!data?.length) {
            enqueueSnackbar({ variant: 'info', message: 'No active job definitions found in this region.' });
        }
        setJobDefinitionNames(data?.map((definition) => definition.jobDefinitionName) ?? []);
    };

    const handleJobDefinitionSelection = (name: string) => {
        onUpdateAwsConfig({ job_definition_name: name });
        setJobDefinitionNames([]);
    };

    const renderTextField = ({ field, label, placeholder, helperText, required }: TextConfigField) => (
        <Fragment key={field}>
            <FormLabel htmlFor={`${idPrefix}-${field}`} required={required}>
                {label}
            </FormLabel>
            <TextField
                id={`${idPrefix}-${field}`}
                fullWidth
                size="medium"
                required={required}
                value={awsConfig?.[field] || ''}
                onChange={(event) => onUpdateAwsConfig({ [field]: event.target.value })}
                placeholder={placeholder}
                helperText={helperText}
            />
        </Fragment>
    );

    return (
        <>
            <EditFormSection
                title="AWS credentials"
                description="Credentials are encrypted at rest and never shown again."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel>Credentials</FormLabel>
                    {isEnteringCredentials ? (
                        <Stack spacing={2} alignItems="flex-start">
                            <TextField
                                fullWidth
                                size="medium"
                                label="Access key ID"
                                value={awsCredentials.accessKeyId}
                                onChange={(event) => onAwsCredentialsChange({ accessKeyId: event.target.value })}
                                placeholder="AKIA..."
                            />
                            <TextField
                                fullWidth
                                size="medium"
                                type="password"
                                label="Secret access key"
                                value={awsCredentials.secretAccessKey}
                                onChange={(event) => onAwsCredentialsChange({ secretAccessKey: event.target.value })}
                                helperText="Replacing credentials needs both values."
                            />
                            {hasSavedCredentials && (
                                <Button size="small" onClick={onAwsCredentialsReplaceCancel}>
                                    Cancel
                                </Button>
                            )}
                        </Stack>
                    ) : (
                        <Stack spacing={1} alignItems="flex-start">
                            <Typography variant="body2">Saved</Typography>
                            <Button size="small" onClick={onAwsCredentialsReplaceStart}>
                                Replace
                            </Button>
                        </Stack>
                    )}
                </PageSection>
            </EditFormSection>

            <EditFormSection title="AWS Batch" description="Where jobs run in AWS." showDivider={false}>
                <PageSection layout="dualColumn">
                    {CONFIG_FIELDS_BEFORE_JOB_DEFINITION.map(renderTextField)}
                    <FormLabel htmlFor={`${idPrefix}-job-definition`} required>
                        Job definition
                    </FormLabel>
                    <Stack spacing={1}>
                        <Stack direction="row" spacing={1} alignItems="flex-start">
                            <TextField
                                id={`${idPrefix}-job-definition`}
                                fullWidth
                                size="medium"
                                required
                                value={awsConfig?.job_definition_name || ''}
                                onChange={(event) => onUpdateAwsConfig({ job_definition_name: event.target.value })}
                                placeholder="brainlife-basic"
                            />
                            {draft._id && (
                                <Button
                                    variant="outlined"
                                    loading={isLoadingJobDefinitions}
                                    onClick={handleJobDefinitionBrowse}
                                    sx={{ whiteSpace: 'nowrap', height: 56 }}
                                >
                                    Browse
                                </Button>
                            )}
                        </Stack>
                        {jobDefinitionNames.length > 0 && (
                            <List dense sx={{ maxHeight: 200, overflowY: 'auto' }}>
                                {jobDefinitionNames.map((name) => (
                                    <ListItemButton key={name} onClick={() => handleJobDefinitionSelection(name)}>
                                        <ListItemText primary={name} />
                                    </ListItemButton>
                                ))}
                            </List>
                        )}
                        <FormHelperText sx={{ mx: 0 }}>
                            AWS Batch job definition name (must exist in the region).
                        </FormHelperText>
                    </Stack>
                    {CONFIG_FIELDS_AFTER_JOB_DEFINITION.map(renderTextField)}
                </PageSection>
            </EditFormSection>

            <EditFormSection title="Defaults" description="Used when an app does not set its own." showDivider={false}>
                <PageSection layout="dualColumn">
                    {DEFAULT_FIELDS.map(({ field, label, min }) => (
                        <Fragment key={field}>
                            <FormLabel htmlFor={`${idPrefix}-${field}`}>{label}</FormLabel>
                            <TextField
                                id={`${idPrefix}-${field}`}
                                fullWidth
                                size="medium"
                                type="number"
                                slotProps={{ htmlInput: { min } }}
                                value={awsConfig?.[field] ?? ''}
                                onChange={(event) =>
                                    onUpdateAwsConfig({
                                        [field]: event.target.value === '' ? undefined : Number(event.target.value),
                                    })
                                }
                            />
                        </Fragment>
                    ))}
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default ResourceSettingsAws;
