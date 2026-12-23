import { IResource } from '@/domains/resource/Resource.model';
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

vi.mock('@/domains/resource/useUpdateResource', () => ({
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
            hostname: 'login.cluster.edu',
            username: 'brlife',
            workdir: '/scratch/brlife',
            services: [{ name: 'org/app-a', score: 10 }],
        },
        ...overrides,
    };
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

describe('useResourceEdit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('initialization', () => {
        it('returns null when resource is undefined', () => {
            const { result } = renderHook(() => useResourceEdit(undefined));
            expect(result.current).toBeNull();
        });

        it('initializes draft from the resource', async () => {
            const resource = buildResource();
            const hook = await renderReadyForm(resource);

            expect(getApi(hook).draft).toEqual(resource);
        });

        it('re-initializes draft when resource id changes', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });
            expect(getApi(hook).draft.name).toBe('Edited locally');

            const replacementResource = buildResource({ _id: 'resource-2', name: 'Replacement Resource' });
            act(() => {
                hook.rerender({ currentResource: replacementResource });
            });

            await waitFor(() => {
                expect(getApi(hook).draft._id).toBe('resource-2');
                expect(getApi(hook).draft.name).toBe('Replacement Resource');
            });
        });

        it('re-initializes draft when resource version changes', async () => {
            const hook = await renderReadyForm(buildResource({ __v: 1 }));

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });
            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);

            act(() => {
                hook.rerender({ currentResource: buildResource({ __v: 2, name: 'Saved Resource' }) });
            });

            expect(getApi(hook).draft.__v).toBe(2);
            expect(getApi(hook).draft.name).toBe('Saved Resource');
            expect(getApi(hook).isDirty).toBe(false);
        });

        it('keeps local edits and dirty state when a refetch returns the same id and version', async () => {
            const hook = await renderReadyForm(buildResource({ __v: 1 }));

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentResource: buildResource({ __v: 1, name: 'Changed on server' }) });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('resets dirty state when resource id changes', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });
            expect(getApi(hook).isDirty).toBe(true);

            act(() => {
                hook.rerender({ currentResource: buildResource({ _id: 'resource-2', name: 'Replacement Resource' }) });
            });

            expect(getApi(hook).draft.name).toBe('Replacement Resource');
            expect(getApi(hook).isDirty).toBe(false);
        });

        it('keeps the existing draft when resource becomes undefined', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentResource: undefined });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('keeps local edits when the same resource returns after being undefined', async () => {
            const hook = await renderReadyForm(buildResource({ __v: 1 }));

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentResource: undefined });
            });
            act(() => {
                hook.rerender({ currentResource: buildResource({ __v: 1, name: 'Changed on server' }) });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });
    });

    describe('field updates', () => {
        it('updateField updates top-level resource metadata', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('name', 'Renamed Resource');
                getApi(hook).updateField('active', false);
            });

            expect(getApi(hook).draft.name).toBe('Renamed Resource');
            expect(getApi(hook).draft.active).toBe(false);
        });

        it('updateField replaces gids', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('gids', [42, 43]);
            });

            expect(getApi(hook).draft.gids).toEqual([42, 43]);
        });

        it('updateConfig merges config updates', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateConfig({ desc: 'Updated description', maxtask: '25' });
            });

            expect(getApi(hook).draft.config).toMatchObject({
                desc: 'Updated description',
                maxtask: '25',
                services: [{ name: 'org/app-a', score: 10 }],
            });
        });
    });

    describe('public project access (gids)', () => {
        it('stores public access when gids include the all-projects group id', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('gids', [1, 99]);
            });

            expect(getApi(hook).draft.gids).toEqual([1, 99]);
        });

        it('allows making a resource public without any specific projects', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('gids', [1]);
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(expect.objectContaining({ gids: [1] }), expect.any(Object));
        });

        it('allows removing public access while keeping selected projects', async () => {
            const hook = await renderReadyForm(buildResource({ gids: [1, 99] }));

            act(() => {
                getApi(hook).updateField('gids', [99]);
            });

            expect(getApi(hook).draft.gids).toEqual([99]);
        });

        it('preserves public access when project gids are updated alongside it', async () => {
            const hook = await renderReadyForm(buildResource({ gids: [1, 99] }));

            act(() => {
                getApi(hook).updateField('gids', [1, 42]);
            });

            expect(getApi(hook).draft.gids).toEqual([1, 42]);
        });
    });

    describe('services', () => {
        it('addService appends a default service', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).addService();
            });

            expect(getApi(hook).draft.config?.services).toEqual([
                { name: 'org/app-a', score: 10 },
                { name: '', score: 10 },
            ]);
        });

        it('addService accepts an initial name and score', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).addService({ name: 'org/app-b', score: 10 });
            });

            expect(getApi(hook).draft.config?.services).toEqual([
                { name: 'org/app-a', score: 10 },
                { name: 'org/app-b', score: 10 },
            ]);
        });

        it('addService defaults score to 10 when only a name is provided', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).addService({ name: 'org/app-b' });
            });

            expect(getApi(hook).draft.config?.services).toEqual([
                { name: 'org/app-a', score: 10 },
                { name: 'org/app-b', score: 10 },
            ]);
        });

        it('updateService can update score without changing the app name', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateService(0, { score: 25 });
            });

            expect(getApi(hook).draft.config?.services).toEqual([{ name: 'org/app-a', score: 25 }]);
        });

        it('removeService removes a service by index', async () => {
            const hook = await renderReadyForm(
                buildResource({
                    config: {
                        services: [
                            { name: 'org/app-a', score: 10 },
                            { name: 'org/app-b', score: 5 },
                        ],
                    },
                })
            );

            act(() => {
                getApi(hook).removeService(0);
            });

            expect(getApi(hook).draft.config?.services).toEqual([{ name: 'org/app-b', score: 5 }]);
        });

        it('updateService merges updates into the service at the given index', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateService(0, { name: 'org/app-updated', score: 20 });
            });

            expect(getApi(hook).draft.config?.services).toEqual([{ name: 'org/app-updated', score: 20 }]);
        });
    });

    describe('api surface', () => {
        it('exposes isSubmitting from the update mutation', async () => {
            const hook = await renderReadyForm(buildResource());

            expect(getApi(hook).isSubmitting).toBe(false);
        });
    });

    describe('isDirty', () => {
        it('is false until a change is made', async () => {
            const hook = await renderReadyForm(buildResource());

            expect(getApi(hook).isDirty).toBe(false);
        });

        it('becomes true after a field change', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).updateField('name', 'Renamed Resource');
            });

            expect(getApi(hook).isDirty).toBe(true);
        });

        it('becomes true after a service change', async () => {
            const hook = await renderReadyForm(buildResource());

            act(() => {
                getApi(hook).addService({ name: 'org/new-app' });
            });

            expect(getApi(hook).isDirty).toBe(true);
        });
    });

    describe('handleCancel', () => {
        it('navigates back to the resource page', async () => {
            const resource = buildResource();
            const hook = await renderReadyForm(resource);

            act(() => {
                getApi(hook).handleCancel();
            });

            expect(mockNavigate).toHaveBeenCalledWith('/resources/resource-1');
        });
    });

    describe('handleSubmit', () => {
        it('rejects an empty resource name', async () => {
            const hook = await renderReadyForm(buildResource({ name: '   ' }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please enter a resource name',
            });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });

        it('rejects when no projects are selected', async () => {
            const hook = await renderReadyForm(buildResource({ gids: [] }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please select at least one project to use this resource',
            });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });

        it('rejects when no admins are selected', async () => {
            const hook = await renderReadyForm(buildResource({ admins: [] }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please select at least one admin to edit this resource',
            });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });

        it('rejects an SSH resource without hostname, username or workdir', async () => {
            const hook = await renderReadyForm(buildResource({ resource_type: 'ssh', config: { hostname: 'login' } }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please enter the hostname, username and workdir',
            });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });

        it('does not ask an AWS Batch resource for SSH connection fields', async () => {
            const hook = await renderReadyForm(buildResource({ resource_type: 'aws_batch', config: { desc: '' } }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalled();
        });

        it('sends stored AWS credentials back as true with the edited AWS Batch settings', async () => {
            const hook = await renderReadyForm(
                buildResource({
                    resource_type: 'aws_batch',
                    config: { desc: '' },
                    aws_config: { region: 'us-east-1', batch_queue: 'old-queue', enc_credentials: true },
                })
            );

            act(() => {
                getApi(hook).updateField('aws_config', {
                    ...getApi(hook).draft.aws_config,
                    batch_queue: 'new-queue',
                    default_vcpus: 4,
                });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({
                    aws_config: {
                        region: 'us-east-1',
                        batch_queue: 'new-queue',
                        default_vcpus: 4,
                        enc_credentials: true,
                    },
                }),
                expect.any(Object)
            );
        });

        it('rejects new AWS credentials that are missing the key ID or the secret', async () => {
            const hook = await renderReadyForm(
                buildResource({
                    resource_type: 'aws_batch',
                    config: { desc: '' },
                    aws_config: { enc_credentials: { accessKeyId: 'AKIANEW', secretAccessKey: '' } },
                })
            );

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please enter both the AWS access key ID and the secret access key',
            });
            expect(mockUpdateResource).not.toHaveBeenCalled();
        });

        it('sends a full pair of new AWS credentials for amaretti to encrypt', async () => {
            const credentials = { accessKeyId: 'AKIANEW', secretAccessKey: 'new-secret' };
            const hook = await renderReadyForm(
                buildResource({
                    resource_type: 'aws_batch',
                    config: { desc: '' },
                    aws_config: { enc_credentials: credentials },
                })
            );

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({ aws_config: { enc_credentials: credentials } }),
                expect.any(Object)
            );
        });

        it('sends a stored private key back as true, so the API keeps it', async () => {
            const resource = buildResource();
            const hook = await renderReadyForm({
                ...resource,
                config: { ...resource.config, ssh_public: 'ssh-rsa AAAA', enc_ssh_private: true },
            });

            act(() => {
                getApi(hook).updateConfig({ workdir: '/scratch/new' });
            });
            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({
                    config: expect.objectContaining({ workdir: '/scratch/new', enc_ssh_private: true }),
                }),
                expect.any(Object)
            );
        });

        it('submits a trimmed draft to the update mutation', async () => {
            const hook = await renderReadyForm(buildResource({ name: '  Trimmed Name  ' }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateResource).toHaveBeenCalledWith(
                expect.objectContaining({
                    _id: 'resource-1',
                    name: 'Trimmed Name',
                    gids: [99],
                }),
                expect.any(Object)
            );
        });

        it('shows success feedback and clears dirty after a successful update', async () => {
            const hook = await renderReadyForm(buildResource());
            act(() => {
                getApi(hook).updateField('name', 'Edited Resource');
            });
            expect(getApi(hook).isDirty).toBe(true);

            mockUpdateResource.mockImplementation((_resource, options) => {
                options.onSuccess();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'success',
                message: 'Resource updated successfully',
            });
            expect(getApi(hook).isDirty).toBe(false);
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        it('shows an error snackbar when the update fails', async () => {
            const hook = await renderReadyForm(buildResource());
            mockUpdateResource.mockImplementation((_resource, options) => {
                options.onError();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'There was an error updating this resource',
            });
            expect(mockNavigate).not.toHaveBeenCalled();
        });
    });
});
