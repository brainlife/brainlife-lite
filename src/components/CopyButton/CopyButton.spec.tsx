import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CopyButton from './CopyButton';

const { enqueueSnackbar, writeText } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn(), writeText: vi.fn() }));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar }),
}));

describe('CopyButton', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    });

    it('confirms the copy once the clipboard accepts the text', async () => {
        writeText.mockResolvedValue(undefined);
        render(<CopyButton textToCopy="hello" tooltip="copy it" />);

        fireEvent.click(screen.getByRole('button', { name: 'copy it' }));

        await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalledWith({ message: 'Copied', variant: 'success' }));
        expect(writeText).toHaveBeenCalledWith('hello');
    });

    it('tells the user when the clipboard refuses the text', async () => {
        writeText.mockRejectedValue(new Error('denied'));
        render(<CopyButton textToCopy="hello" tooltip="copy it" />);

        fireEvent.click(screen.getByRole('button', { name: 'copy it' }));

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith({ message: 'Unable to copy to clipboard', variant: 'error' })
        );
        expect(enqueueSnackbar).not.toHaveBeenCalledWith({ message: 'Copied', variant: 'success' });
    });
});
