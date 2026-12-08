import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AvatarProfile from './AvatarProfile';

const { enqueueSnackbar, writeText } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn(), writeText: vi.fn() }));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar }),
}));

const user = { username: 'ada', fullname: 'Ada Lovelace', email: 'ada@example.com' };

function clickProfile() {
    render(<AvatarProfile user={user} displayName="username" variant="dense" />);
    fireEvent.click(screen.getByText('ada'));
}

describe('AvatarProfile e-mail copy', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    });

    it('confirms the copy once the clipboard accepts the e-mail', async () => {
        writeText.mockResolvedValue(undefined);
        clickProfile();

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith({ variant: 'success', message: 'E-mail copied' })
        );
        expect(writeText).toHaveBeenCalledWith('Ada Lovelace <ada@example.com>');
    });

    it('tells the user when the clipboard refuses the e-mail', async () => {
        writeText.mockRejectedValue(new Error('denied'));
        clickProfile();

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Unable to copy e-mail to clipboard',
            })
        );
    });

    it('tells the user when the browser has no clipboard, as on an insecure origin', () => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
        clickProfile();

        expect(enqueueSnackbar).toHaveBeenCalledWith({
            variant: 'error',
            message: 'Unable to copy e-mail to clipboard',
        });
    });
});
