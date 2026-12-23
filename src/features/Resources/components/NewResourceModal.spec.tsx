import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import NewResourceModal from './NewResourceModal';

const { mockCreateResource, mockGenerateSshKeyPair, mockEnqueueSnackbar } = vi.hoisted(() => ({
    mockCreateResource: vi.fn(),
    mockGenerateSshKeyPair: vi.fn(),
    mockEnqueueSnackbar: vi.fn(),
}));

vi.mock('@/domains/resource/useCreateResource', () => ({
    default: () => ({ mutate: mockCreateResource, isPending: false }),
}));
vi.mock('@/lib/generateSshKeyPair', () => ({ generateSshKeyPair: mockGenerateSshKeyPair }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 7 } } }) }));
vi.mock('notistack', () => ({ enqueueSnackbar: mockEnqueueSnackbar }));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
vi.mock('./ResourceProjectsEditor', () => ({
    default: ({ onChange }: { onChange: (groupIds: number[]) => void }) => (
        <button type="button" onClick={() => onChange([12])}>
            pick project
        </button>
    ),
}));

function renderModal() {
    render(
        <ThemeProvider theme={theme}>
            <NewResourceModal isOpen onClose={vi.fn()} />
        </ThemeProvider>
    );
}

function fillBaseFields() {
    fireEvent.change(screen.getByPlaceholderText('My new resource'), { target: { value: 'My cluster' } });
    fireEvent.click(screen.getByRole('button', { name: 'pick project' }));
}

describe('NewResourceModal', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockGenerateSshKeyPair.mockResolvedValue({ publicKey: 'ssh-rsa NEWKEY', privateKey: 'PRIVATE' });
    });

    it('asks an SSH resource for its login node before it can be created', () => {
        renderModal();
        fillBaseFields();

        expect(screen.getByRole('button', { name: 'Create Resource' })).toBeDisabled();

        fireEvent.change(screen.getByLabelText(/^Hostname/), { target: { value: ' login.cluster.edu ' } });
        fireEvent.change(screen.getByLabelText(/^Username/), { target: { value: 'brlife' } });
        fireEvent.change(screen.getByLabelText(/^Workdir/), { target: { value: '/scratch/brlife' } });

        expect(screen.getByRole('button', { name: 'Create Resource' })).toBeEnabled();
    });

    it('creates an SSH resource with its login node and a new key pair', async () => {
        renderModal();
        fillBaseFields();
        fireEvent.change(screen.getByLabelText(/^Hostname/), { target: { value: ' login.cluster.edu ' } });
        fireEvent.change(screen.getByLabelText(/^Username/), { target: { value: 'brlife' } });
        fireEvent.change(screen.getByLabelText(/^Workdir/), { target: { value: '/scratch/brlife' } });
        fireEvent.change(screen.getByLabelText(/^I\/O hostname/), { target: { value: 'data.cluster.edu' } });

        fireEvent.click(screen.getByRole('button', { name: 'Create Resource' }));

        await waitFor(() => expect(mockCreateResource).toHaveBeenCalled());
        expect(mockCreateResource.mock.calls[0][0]).toEqual({
            name: 'My cluster',
            resource_type: 'ssh',
            active: true,
            admins: ['7'],
            gids: [12],
            config: {
                desc: '',
                services: [],
                hostname: 'login.cluster.edu',
                username: 'brlife',
                workdir: '/scratch/brlife',
                io_hostname: 'data.cluster.edu',
                ssh_public: 'ssh-rsa NEWKEY',
                enc_ssh_private: 'PRIVATE',
            },
        });
    });

    it('leaves out io_hostname when it is empty', async () => {
        renderModal();
        fillBaseFields();
        fireEvent.change(screen.getByLabelText(/^Hostname/), { target: { value: 'login' } });
        fireEvent.change(screen.getByLabelText(/^Username/), { target: { value: 'brlife' } });
        fireEvent.change(screen.getByLabelText(/^Workdir/), { target: { value: '/scratch' } });

        fireEvent.click(screen.getByRole('button', { name: 'Create Resource' }));

        await waitFor(() => expect(mockCreateResource).toHaveBeenCalled());
        expect(mockCreateResource.mock.calls[0][0].config).not.toHaveProperty('io_hostname');
    });

    it('does not ask an AWS Batch resource for a login node or make a key', async () => {
        renderModal();
        fireEvent.click(screen.getByLabelText('AWS Batch'));
        fillBaseFields();

        expect(screen.queryByLabelText(/^Hostname/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Create Resource' }));

        await waitFor(() => expect(mockCreateResource).toHaveBeenCalled());
        expect(mockGenerateSshKeyPair).not.toHaveBeenCalled();
        expect(mockCreateResource.mock.calls[0][0].config).toEqual({ desc: '', services: [] });
    });

    it('creates an AWS Batch resource with the classic editor defaults and no credentials', async () => {
        renderModal();
        fireEvent.click(screen.getByLabelText('AWS Batch'));
        fillBaseFields();
        fireEvent.click(screen.getByRole('button', { name: 'Create Resource' }));

        await waitFor(() => expect(mockCreateResource).toHaveBeenCalled());
        expect(mockCreateResource.mock.calls[0][0]).toMatchObject({
            resource_type: 'aws_batch',
            aws_config: {
                region: 'us-east-1',
                batch_queue: '',
                s3_bucket: '',
                log_group: '',
                job_definition_name: '',
                default_vcpus: 2,
                default_memory: 4096,
                default_timeout: 3600,
            },
        });
        expect(mockCreateResource.mock.calls[0][0].aws_config).not.toHaveProperty('enc_credentials');
    });

    it('does not create the resource when the key pair cannot be generated', async () => {
        mockGenerateSshKeyPair.mockRejectedValue(new Error('no crypto'));
        renderModal();
        fillBaseFields();
        fireEvent.change(screen.getByLabelText(/^Hostname/), { target: { value: 'login' } });
        fireEvent.change(screen.getByLabelText(/^Username/), { target: { value: 'brlife' } });
        fireEvent.change(screen.getByLabelText(/^Workdir/), { target: { value: '/scratch' } });

        fireEvent.click(screen.getByRole('button', { name: 'Create Resource' }));

        await waitFor(() =>
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith('Could not generate an SSH key pair in this browser.', {
                variant: 'error',
            })
        );
        expect(mockCreateResource).not.toHaveBeenCalled();
    });
});
