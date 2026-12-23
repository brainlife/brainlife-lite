import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceSettingsAwsCredentials from './ResourceSettingsAwsCredentials';

type EncCredentials = NonNullable<IResource['aws_config']>['enc_credentials'];

function renderCredentials(credentials: EncCredentials) {
    const onCredentialsChange = vi.fn();
    const view = render(
        <ThemeProvider theme={theme}>
            <ResourceSettingsAwsCredentials credentials={credentials} onCredentialsChange={onCredentialsChange} />
        </ThemeProvider>
    );
    const rerender = (nextCredentials: EncCredentials) =>
        view.rerender(
            <ThemeProvider theme={theme}>
                <ResourceSettingsAwsCredentials
                    credentials={nextCredentials}
                    onCredentialsChange={onCredentialsChange}
                />
            </ThemeProvider>
        );
    return { onCredentialsChange, rerender };
}

describe('ResourceSettingsAwsCredentials', () => {
    it('shows stored credentials only as Saved, with a Replace button and no inputs', () => {
        renderCredentials(true);

        expect(screen.getByText('Saved')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Replace' })).toBeInTheDocument();
        expect(screen.queryByLabelText('Access key ID')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Secret access key')).not.toBeInTheDocument();
    });

    it('asks for a key pair when none is stored, with the secret in a password field', () => {
        const { onCredentialsChange, rerender } = renderCredentials(undefined);

        expect(screen.getByLabelText('Secret access key')).toHaveAttribute('type', 'password');

        fireEvent.change(screen.getByLabelText('Access key ID'), { target: { value: ' AKIANEW ' } });
        expect(onCredentialsChange).toHaveBeenLastCalledWith({ accessKeyId: 'AKIANEW', secretAccessKey: '' });

        rerender({ accessKeyId: 'AKIANEW', secretAccessKey: '' });
        fireEvent.change(screen.getByLabelText('Secret access key'), { target: { value: 'new-secret' } });
        expect(onCredentialsChange).toHaveBeenLastCalledWith({
            accessKeyId: 'AKIANEW',
            secretAccessKey: 'new-secret',
        });
    });

    it('clears back to no credentials when both fields are emptied and none were stored', () => {
        const { onCredentialsChange } = renderCredentials({ accessKeyId: 'AKIANEW', secretAccessKey: '' });

        fireEvent.change(screen.getByLabelText('Access key ID'), { target: { value: '' } });

        expect(onCredentialsChange).toHaveBeenLastCalledWith(undefined);
    });

    it('replaces stored credentials, and keeps them when the user goes back or clears the fields', () => {
        const { onCredentialsChange, rerender } = renderCredentials(true);

        fireEvent.click(screen.getByRole('button', { name: 'Replace' }));
        expect(screen.getByLabelText('Access key ID')).toHaveValue('');

        fireEvent.change(screen.getByLabelText('Access key ID'), { target: { value: 'AKIANEW' } });
        expect(onCredentialsChange).toHaveBeenLastCalledWith({ accessKeyId: 'AKIANEW', secretAccessKey: '' });

        rerender({ accessKeyId: 'AKIANEW', secretAccessKey: '' });
        fireEvent.change(screen.getByLabelText('Access key ID'), { target: { value: '' } });
        expect(onCredentialsChange).toHaveBeenLastCalledWith(true);

        fireEvent.click(screen.getByRole('button', { name: 'Keep the saved credentials' }));
        expect(onCredentialsChange).toHaveBeenLastCalledWith(true);
        rerender(true);
        expect(screen.getByText('Saved')).toBeInTheDocument();
    });
});
