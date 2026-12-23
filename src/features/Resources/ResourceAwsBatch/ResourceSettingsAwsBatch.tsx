import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import { FormLabel, TextField } from '@mui/material';
import { useId } from 'react';
import ResourceAwsJobDefinitionPicker from './ResourceAwsJobDefinitionPicker';
import ResourceSettingsAwsCredentials from './ResourceSettingsAwsCredentials';

type AwsConfig = NonNullable<IResource['aws_config']>;
type AwsTextField = 'region' | 'batch_queue' | 's3_bucket' | 'log_group' | 'batch_compute_environment';
type AwsRoleField = 'job_role_arn' | 'execution_role_arn';
type AwsDefaultField = 'default_vcpus' | 'default_memory' | 'default_timeout';

const AWS_TEXT_FIELDS: { field: AwsTextField; label: string; placeholder: string; help: string; required?: boolean }[] =
    [
        {
            field: 'region',
            label: 'AWS region',
            placeholder: 'us-east-1',
            help: 'AWS region where your Batch resources are deployed.',
            required: true,
        },
        {
            field: 'batch_queue',
            label: 'Job queue',
            placeholder: 'brainlife-queue',
            help: 'Name of the AWS Batch job queue.',
            required: true,
        },
        {
            field: 's3_bucket',
            label: 'S3 bucket',
            placeholder: 'my-brainlife-bucket',
            help: 'Task outputs go to s3://<bucket>/tasks/<task_id>/ and archived datasets live in s3://<bucket>/archive/<project_id>/<dataset_id>/.',
            required: true,
        },
        {
            field: 'log_group',
            label: 'CloudWatch log group',
            placeholder: '/aws/batch/job',
            help: 'Log group for job logs. If left blank, amaretti infers it from the job definition name.',
        },
        {
            field: 'batch_compute_environment',
            label: 'Compute environment',
            placeholder: 'brainlife-ce (optional)',
            help: 'Optional. Shown on the resource page and used to read its capacity.',
        },
    ];

const AWS_ROLE_FIELDS: { field: AwsRoleField; label: string }[] = [
    { field: 'job_role_arn', label: 'Job role ARN' },
    { field: 'execution_role_arn', label: 'Execution role ARN' },
];

const AWS_DEFAULT_FIELDS: { field: AwsDefaultField; label: string; min: number }[] = [
    { field: 'default_vcpus', label: 'Default vCPUs', min: 1 },
    { field: 'default_memory', label: 'Default memory (MiB)', min: 512 },
    { field: 'default_timeout', label: 'Default timeout (seconds)', min: 60 },
];

// AWS Batch settings of a resource, the same fields the classic resource editor edits (resourceedit.vue "AWS Batch
// configuration"). Saved with the rest of the settings form, in the same PUT /resource/:id.
function ResourceSettingsAwsBatch({
    resourceId,
    awsConfig,
    onUpdateAwsConfig,
}: {
    resourceId: string;
    awsConfig: AwsConfig;
    onUpdateAwsConfig: (updates: Partial<AwsConfig>) => void;
}) {
    const fieldIdPrefix = useId();
    const fieldId = (field: keyof AwsConfig) => `${fieldIdPrefix}-${field}`;

    return (
        <>
            <ResourceSettingsAwsCredentials
                credentials={awsConfig.enc_credentials}
                onCredentialsChange={(credentials) => onUpdateAwsConfig({ enc_credentials: credentials })}
            />

            <EditFormSection
                title="AWS Batch"
                description="Where brainlife submits jobs and stores their outputs."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    {AWS_TEXT_FIELDS.map(({ field, label, placeholder, help, required }) => [
                        <FormLabel key={`${field}-label`} htmlFor={fieldId(field)} required={required}>
                            {label}
                        </FormLabel>,
                        <TextField
                            key={field}
                            id={fieldId(field)}
                            fullWidth
                            value={awsConfig[field] ?? ''}
                            onChange={(event) => onUpdateAwsConfig({ [field]: event.target.value.trim() })}
                            placeholder={placeholder}
                            helperText={help}
                        />,
                    ])}
                    <FormLabel htmlFor={fieldId('job_definition_name')} required>
                        Job definition
                    </FormLabel>
                    <ResourceAwsJobDefinitionPicker
                        resourceId={resourceId}
                        inputId={fieldId('job_definition_name')}
                        jobDefinitionName={awsConfig.job_definition_name ?? ''}
                        onJobDefinitionNameChange={(name) => onUpdateAwsConfig({ job_definition_name: name })}
                    />
                    {AWS_ROLE_FIELDS.map(({ field, label }) => [
                        <FormLabel key={`${field}-label`} htmlFor={fieldId(field)}>
                            {label}
                        </FormLabel>,
                        <TextField
                            key={field}
                            id={fieldId(field)}
                            fullWidth
                            value={awsConfig[field] ?? ''}
                            onChange={(event) => onUpdateAwsConfig({ [field]: event.target.value.trim() })}
                            placeholder="arn:aws:iam::... (optional)"
                        />,
                    ])}
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Job defaults"
                description="vCPUs, memory and time limit given to each job on this resource."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    {AWS_DEFAULT_FIELDS.map(({ field, label, min }) => [
                        <FormLabel key={`${field}-label`} htmlFor={fieldId(field)}>
                            {label}
                        </FormLabel>,
                        <TextField
                            key={field}
                            id={fieldId(field)}
                            type="number"
                            fullWidth
                            value={awsConfig[field] ?? ''}
                            onChange={(event) =>
                                onUpdateAwsConfig({
                                    [field]: event.target.value === '' ? undefined : Number(event.target.value),
                                })
                            }
                            slotProps={{ htmlInput: { min } }}
                        />,
                    ])}
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default ResourceSettingsAwsBatch;
