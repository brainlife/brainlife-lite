import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceSettingsAwsBatch from './ResourceSettingsAwsBatch';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));

type AwsConfig = NonNullable<IResource['aws_config']>;

const SAVED_CONFIG: AwsConfig = {
    region: 'us-east-2',
    batch_queue: 'brainlife-queue',
    s3_bucket: 'brainlife-bucket',
    log_group: '/aws/batch/job',
    job_definition_name: 'brainlife-basic',
    batch_compute_environment: 'brainlife-ce',
    job_role_arn: 'arn:aws:iam::1:role/job',
    execution_role_arn: 'arn:aws:iam::1:role/exec',
    default_vcpus: 2,
    default_memory: 4096,
    default_timeout: 3600,
    enc_credentials: true,
};

function renderAwsBatch(awsConfig: AwsConfig = SAVED_CONFIG) {
    const onUpdateAwsConfig = vi.fn();
    render(
        <QueryClientProvider client={new QueryClient()}>
            <ThemeProvider theme={theme}>
                <ResourceSettingsAwsBatch resourceId="r1" awsConfig={awsConfig} onUpdateAwsConfig={onUpdateAwsConfig} />
            </ThemeProvider>
        </QueryClientProvider>
    );
    return { onUpdateAwsConfig };
}

describe('ResourceSettingsAwsBatch', () => {
    beforeEach(() => {
        mocks.get.mockReset();
    });

    it('shows every AWS Batch field the classic editor edits, and never the stored credentials', () => {
        renderAwsBatch();

        expect(screen.getByLabelText(/AWS region/)).toHaveValue('us-east-2');
        expect(screen.getByLabelText(/Job queue/)).toHaveValue('brainlife-queue');
        expect(screen.getByLabelText(/S3 bucket/)).toHaveValue('brainlife-bucket');
        expect(screen.getByLabelText('CloudWatch log group')).toHaveValue('/aws/batch/job');
        expect(screen.getByLabelText(/Job definition/)).toHaveValue('brainlife-basic');
        expect(screen.getByLabelText('Compute environment')).toHaveValue('brainlife-ce');
        expect(screen.getByLabelText('Job role ARN')).toHaveValue('arn:aws:iam::1:role/job');
        expect(screen.getByLabelText('Execution role ARN')).toHaveValue('arn:aws:iam::1:role/exec');
        expect(screen.getByLabelText('Default vCPUs')).toHaveValue(2);
        expect(screen.getByLabelText('Default memory (MiB)')).toHaveValue(4096);
        expect(screen.getByLabelText('Default timeout (seconds)')).toHaveValue(3600);
        expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    it('sends trimmed text and numbers back as AWS config updates', () => {
        const { onUpdateAwsConfig } = renderAwsBatch();

        fireEvent.change(screen.getByLabelText(/Job queue/), { target: { value: ' new-queue ' } });
        expect(onUpdateAwsConfig).toHaveBeenLastCalledWith({ batch_queue: 'new-queue' });

        fireEvent.change(screen.getByLabelText('Default memory (MiB)'), { target: { value: '8192' } });
        expect(onUpdateAwsConfig).toHaveBeenLastCalledWith({ default_memory: 8192 });

        fireEvent.change(screen.getByLabelText('Default vCPUs'), { target: { value: '' } });
        expect(onUpdateAwsConfig).toHaveBeenLastCalledWith({ default_vcpus: undefined });
    });

    it('lists job definitions on Browse and fills in the one the user picks', async () => {
        mocks.get.mockResolvedValue({
            data: { definitions: [{ name: 'brainlife-gpu', arn: 'arn:jd:gpu', revision: 7 }] },
        });
        const { onUpdateAwsConfig } = renderAwsBatch();

        expect(mocks.get).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Browse' }));

        expect(await screen.findByText('revision 7')).toBeInTheDocument();
        expect(mocks.get.mock.calls[0][0]).toMatch(/resource\/r1\/batch\/job-definitions$/);
        fireEvent.click(screen.getByText('brainlife-gpu'));
        expect(onUpdateAwsConfig).toHaveBeenLastCalledWith({ job_definition_name: 'brainlife-gpu' });
        expect(screen.queryByRole('list', { name: 'Job definitions' })).not.toBeInTheDocument();
    });

    it('says when the region has no job definitions, and shows the API error when the lookup fails', async () => {
        mocks.get.mockResolvedValueOnce({ data: { definitions: [] } });
        renderAwsBatch();

        fireEvent.click(screen.getByRole('button', { name: 'Browse' }));
        expect(await screen.findByText('No active job definitions found in this region.')).toBeInTheDocument();

        const error = new AxiosError('Forbidden');
        error.response = { data: { message: 'Failed to list job definitions: denied' } } as never;
        mocks.get.mockRejectedValueOnce(error);
        fireEvent.click(screen.getByRole('button', { name: 'Browse' }));
        expect(await screen.findByText('Failed to list job definitions: denied')).toBeInTheDocument();
    });
});
