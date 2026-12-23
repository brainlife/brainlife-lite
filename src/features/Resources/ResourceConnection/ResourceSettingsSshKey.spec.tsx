import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceSettingsSshKey from './ResourceSettingsSshKey';

const { mockGenerateSshKeyPair, mockEnqueueSnackbar } = vi.hoisted(() => ({
    mockGenerateSshKeyPair: vi.fn(),
    mockEnqueueSnackbar: vi.fn(),
}));

vi.mock('@/lib/generateSshKeyPair', () => ({ generateSshKeyPair: mockGenerateSshKeyPair }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }) }));

type ResourceConfig = NonNullable<IResource['config']>;

const NEW_PRIVATE_KEY = '-----BEGIN RSA PRIVATE KEY-----\nNEW\n-----END RSA PRIVATE KEY-----\n';

function renderSshKey(config: ResourceConfig) {
    const onUpdateConfig = vi.fn();
    const view = render(
        <ThemeProvider theme={theme}>
            <ResourceSettingsSshKey config={config} onUpdateConfig={onUpdateConfig} />
        </ThemeProvider>
    );
    const rerender = (nextConfig: ResourceConfig) =>
        view.rerender(
            <ThemeProvider theme={theme}>
                <ResourceSettingsSshKey config={nextConfig} onUpdateConfig={onUpdateConfig} />
            </ThemeProvider>
        );
    return { onUpdateConfig, rerender };
}

describe('ResourceSettingsSshKey', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockGenerateSshKeyPair.mockResolvedValue({ publicKey: 'ssh-rsa NEWKEY', privateKey: NEW_PRIVATE_KEY });
    });

    it('shows the public key with a copy button and the authorized_keys hint', () => {
        renderSshKey({ ssh_public: 'ssh-rsa AAAA', enc_ssh_private: true });

        expect(screen.getByLabelText('Public key')).toHaveValue('ssh-rsa AAAA');
        expect(screen.getByRole('button', { name: 'Copy public key' })).toBeInTheDocument();
        expect(screen.getByText(/~\/\.ssh\/authorized_keys on this resource/)).toBeInTheDocument();
    });

    it('shows a stored private key only as Saved, with a Replace button', () => {
        renderSshKey({ ssh_public: 'ssh-rsa AAAA', enc_ssh_private: true });

        expect(screen.getByText('Saved')).toBeInTheDocument();
        expect(screen.queryByLabelText('Private key')).not.toBeInTheDocument();
    });

    it('lets the user paste a replacement key and go back to the saved one', () => {
        const { onUpdateConfig, rerender } = renderSshKey({ ssh_public: 'ssh-rsa AAAA', enc_ssh_private: true });

        fireEvent.click(screen.getByRole('button', { name: 'Replace' }));
        const privateKeyInput = screen.getByLabelText('Private key');
        expect(privateKeyInput).toHaveValue('');

        fireEvent.change(privateKeyInput, { target: { value: 'PASTED' } });
        expect(onUpdateConfig).toHaveBeenLastCalledWith({ enc_ssh_private: 'PASTED' });

        rerender({ ssh_public: 'ssh-rsa AAAA', enc_ssh_private: 'PASTED' });
        fireEvent.change(screen.getByLabelText('Private key'), { target: { value: '' } });
        expect(onUpdateConfig).toHaveBeenLastCalledWith({ enc_ssh_private: true });

        fireEvent.click(screen.getByRole('button', { name: 'Keep the saved key' }));
        expect(onUpdateConfig).toHaveBeenLastCalledWith({ enc_ssh_private: true });
    });

    it('asks before replacing an existing key pair, and does nothing on cancel', async () => {
        renderSshKey({ ssh_public: 'ssh-rsa AAAA', enc_ssh_private: true });

        fireEvent.click(screen.getByRole('button', { name: 'Generate new key pair' }));
        expect(screen.getByText('Replace the SSH key pair?')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(screen.queryByText('Replace the SSH key pair?')).not.toBeInTheDocument());
        expect(mockGenerateSshKeyPair).not.toHaveBeenCalled();
    });

    it('generates a new key pair after confirmation and never shows the private key', async () => {
        const { onUpdateConfig, rerender } = renderSshKey({ ssh_public: 'ssh-rsa AAAA', enc_ssh_private: true });

        fireEvent.click(screen.getByRole('button', { name: 'Generate new key pair' }));
        const dialogButtons = screen.getAllByRole('button', { name: 'Generate new key pair' });
        fireEvent.click(dialogButtons[dialogButtons.length - 1]);

        await waitFor(() =>
            expect(onUpdateConfig).toHaveBeenCalledWith({
                ssh_public: 'ssh-rsa NEWKEY',
                enc_ssh_private: NEW_PRIVATE_KEY,
            })
        );

        rerender({ ssh_public: 'ssh-rsa NEWKEY', enc_ssh_private: NEW_PRIVATE_KEY });
        expect(screen.getByText(/A new private key was generated/)).toBeInTheDocument();
        expect(screen.queryByDisplayValue(NEW_PRIVATE_KEY)).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Private key')).not.toBeInTheDocument();
    });

    it('generates without asking when the resource has no key yet', async () => {
        const { onUpdateConfig } = renderSshKey({});

        fireEvent.click(screen.getByRole('button', { name: 'Generate new key pair' }));

        await waitFor(() => expect(mockGenerateSshKeyPair).toHaveBeenCalled());
        expect(screen.queryByText('Replace the SSH key pair?')).not.toBeInTheDocument();
        await waitFor(() => expect(onUpdateConfig).toHaveBeenCalled());
    });

    it('shows an error when the browser cannot generate a key', async () => {
        mockGenerateSshKeyPair.mockRejectedValue(new Error('no crypto'));
        const { onUpdateConfig } = renderSshKey({});

        fireEvent.click(screen.getByRole('button', { name: 'Generate new key pair' }));

        await waitFor(() =>
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Could not generate a new key pair in this browser',
            })
        );
        expect(onUpdateConfig).not.toHaveBeenCalled();
    });
});
