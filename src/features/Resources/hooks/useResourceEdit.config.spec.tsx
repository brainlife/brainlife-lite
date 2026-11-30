import { IResource } from '@/models/Resource.model';
import { act, renderHook, waitFor } from '@testing-library/react';
import useResourceEdit, { ResourceEditApi } from './useResourceEdit';

const mockNavigate = vi.fn();
const mockEnqueueSnackbar = vi.fn();
const mockUpdateResource = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/hooks/useUpdateResource', () => ({
    default: () => ({ mutate: mockUpdateResource, isPending: false }),
}));

function buildResource(overrides: Partial<IResource> = {}): IResource {
    return {
        _id: 'resource-1',
        name: 'Test Resource',
        avatar: '',
        active: true,
        gids: [99],
        admins: ['admin-1'],
        config: {
            desc: 'A test resource',
            username: 'brainlife',
            hostname: 'login.example.org',
            workdir: '/scratch/brainlife',
            services: [{ name: 'org/app-a', score: 10 }],
        },
        ...overrides,
    };
}

function buildAwsResource(overrides: Partial<IResource> = {}): IResource {
    return buildResource({
        resource_type: 'aws_batch',
        config: { desc: 'An AWS resource', services: [] },
        aws_config: {
            region: 'us-east-1',
            batch_queue: 'brainlife-queue',
            s3_bucket: 'brainlife-bucket',
            job_definition_name: 'brainlife-basic',
            enc_credentials: true,
        },
        ...overrides,
    });
}

async function renderReadyForm(resource: IResource | undefined) {
    const hook = renderHook(({ currentResource }) => useResourceEdit(currentResource), {
        initialProps: { currentResource: resource },
    });

    if (resource) {
        await waitFor(() => {
            expect(hook.result.current).not.toBeNull();
        });
    }

    return hook;
}

function getApi(hook: { result: { current: ResourceEditApi | null } }): ResourceEditApi {
    if (!hook.result.current) {
        throw new Error('Expected useResourceEdit to be initialized');
    }
    return hook.result.current;
}

describe('useResourceEdit configuration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('handleSubmit required configuration', () => {
        const expectRejected = (message: string) => {
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({ variant: 'error', message });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        };

        it.each([
            ['username', 'Please enter the login node username'],
            ['hostname', 'Please enter the login node hostname'],
            ['workdir', 'Please enter the login node workdir'],
        ])('rejects an SSH resource without a %s', async (field, message) => {
            const hook = await renderReadyForm(buildResource());
            act(() => {
                getApi(hook).updateConfig({ [field]: '  ' });
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expectRejected(message);
        });

        it.each([
            ['region', 'Please enter the AWS region'],
            ['batch_queue', 'Please enter the AWS job queue'],
            ['s3_bucket', 'Please enter the AWS S3 bucket'],
            ['job_definition_name', 'Please enter the AWS job definition'],
        ])('rejects an AWS Batch resource without a %s', async (field, message) => {
            const hook = await renderReadyForm(buildAwsResource());
            act(() => {
                getApi(hook).updateAwsConfig({ [field]: '' });
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expectRejected(message);
        });

        it('does not require login node fields for an AWS Batch resource', async () => {
            const hook = await renderReadyForm(buildAwsResource());

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalled();
        });
    });

    describe('resource environment', () => {
        it('shows the saved environment as formatted JSON', async () => {
            const hook = await renderReadyForm(buildResource({ envs: { THREADS: 4 } }));

            expect(JSON.parse(getApi(hook).envsText)).toEqual({ THREADS: 4 });
        });

        it('submits the parsed environment', async () => {
            const hook = await renderReadyForm(buildResource());
            act(() => {
                getApi(hook).updateEnvsText('{"FREESURFER_LICENSE": "abc"}');
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({ envs: { FREESURFER_LICENSE: 'abc' } }),
                expect.any(Object)
            );
        });

        it('exposes the parse error and blocks saving invalid JSON', async () => {
            const hook = await renderReadyForm(buildResource());
            act(() => {
                getApi(hook).updateEnvsText('{"A": ');
            });
            expect(getApi(hook).envsError).toBe('ENV must be valid JSON');

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({ variant: 'error', message: 'ENV must be valid JSON' });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });
    });

    describe('saved credentials', () => {
        it('keeps saved AWS credentials as saved when they were not replaced', async () => {
            const hook = await renderReadyForm(buildAwsResource());

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({ aws_config: expect.objectContaining({ enc_credentials: true }) }),
                expect.any(Object)
            );
        });

        it('submits both new AWS credentials when they were replaced', async () => {
            const hook = await renderReadyForm(buildAwsResource());
            act(() => {
                getApi(hook).startReplacingAwsCredentials();
            });
            act(() => {
                getApi(hook).updateAwsCredentials({ accessKeyId: 'AKIA123', secretAccessKey: 'secret' });
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({
                    aws_config: expect.objectContaining({
                        enc_credentials: { accessKeyId: 'AKIA123', secretAccessKey: 'secret' },
                    }),
                }),
                expect.any(Object)
            );
        });

        it.each([
            ['only the access key ID', { accessKeyId: 'AKIA123' }],
            ['only the secret access key', { secretAccessKey: 'secret' }],
            ['neither value', {}],
        ])('blocks saving when %s was entered while replacing', async (_label, values) => {
            const hook = await renderReadyForm(buildAwsResource());
            act(() => {
                getApi(hook).startReplacingAwsCredentials();
            });
            act(() => {
                getApi(hook).updateAwsCredentials(values);
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please enter both the AWS access key ID and secret access key',
            });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });

        it('keeps saved AWS credentials when replacing is cancelled', async () => {
            const hook = await renderReadyForm(buildAwsResource());
            act(() => {
                getApi(hook).startReplacingAwsCredentials();
            });
            act(() => {
                getApi(hook).updateAwsCredentials({ accessKeyId: 'AKIA123' });
            });
            act(() => {
                getApi(hook).cancelReplacingAwsCredentials();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({ aws_config: expect.objectContaining({ enc_credentials: true }) }),
                expect.any(Object)
            );
        });

        it('keeps a saved SSH private key as saved when it was not replaced', async () => {
            const hook = await renderReadyForm(
                buildResource({ config: { username: 'u', hostname: 'h', workdir: '/w', enc_ssh_private: true } })
            );

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({ config: expect.objectContaining({ enc_ssh_private: true }) }),
                expect.any(Object)
            );
        });
    });

    describe('after a successful save', () => {
        const succeedOnUpdate = () =>
            mockUpdateResource.mockImplementation((_resource, options) => {
                options.onSuccess();
            });

        it('masks a newly entered SSH private key and counts the save so the key section resets', async () => {
            succeedOnUpdate();
            const hook = await renderReadyForm(buildResource());
            expect(getApi(hook).saveCount).toBe(0);
            act(() => {
                getApi(hook).updateConfig({ enc_ssh_private: 'PRIVATE KEY TEXT' });
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(getApi(hook).draft.config?.enc_ssh_private).toBe(true);
            expect(getApi(hook).saveCount).toBe(1);
        });

        it('leaves a resource without a new private key unchanged', async () => {
            succeedOnUpdate();
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(getApi(hook).draft.config?.enc_ssh_private).toBeUndefined();
        });

        it('clears the entered AWS credentials', async () => {
            succeedOnUpdate();
            const hook = await renderReadyForm(buildAwsResource());
            act(() => {
                getApi(hook).startReplacingAwsCredentials();
            });
            act(() => {
                getApi(hook).updateAwsCredentials({ accessKeyId: 'AKIA123', secretAccessKey: 'secret' });
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(getApi(hook).awsCredentials).toEqual({ isReplacing: false, accessKeyId: '', secretAccessKey: '' });
            expect(getApi(hook).draft.aws_config?.enc_credentials).toBe(true);
        });
    });
});
