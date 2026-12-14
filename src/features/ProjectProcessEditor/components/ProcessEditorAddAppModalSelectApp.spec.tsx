import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProcessEditorAddAppModalSelectApp from './ProcessEditorAddAppModalSelectApp';

const { enqueueSnackbar, fetchQuery } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn(), fetchQuery: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQueryClient: () => ({ fetchQuery }),
}));
vi.mock('@/features/Apps/hooks/useAllApps', () => ({ default: () => ({ apps: [] }) }));
vi.mock('@/features/Apps/components/AppsPicker', () => ({
    default: ({ onSelectApp }: { onSelectApp: (app: unknown) => void }) => (
        <button onClick={() => onSelectApp({ _id: 'app-1', name: 'My app' })}>Pick app</button>
    ),
}));

const dataNodes = [{ id: 'data' }] as never;

describe('ProcessEditorAddAppModalSelectApp', () => {
    beforeEach(() => {
        enqueueSnackbar.mockReset();
        fetchQuery.mockReset();
    });

    it('shows an error snackbar when the app cannot be loaded', async () => {
        fetchQuery.mockRejectedValue(new Error('500'));
        const onNext = vi.fn();
        render(
            <ProcessEditorAddAppModalSelectApp
                userId="user-1"
                dataNodes={dataNodes}
                onClose={vi.fn()}
                onNext={onNext}
            />
        );

        fireEvent.click(screen.getByText('Pick app'));
        fireEvent.click(screen.getByRole('button', { name: 'Continue with My app' }));

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to load the selected app', { variant: 'error' })
        );
        expect(onNext).not.toHaveBeenCalled();
    });

    it('continues with the loaded app', async () => {
        const app = { _id: 'app-1', name: 'My app' };
        fetchQuery.mockResolvedValue(app);
        const onNext = vi.fn();
        render(
            <ProcessEditorAddAppModalSelectApp
                userId="user-1"
                dataNodes={dataNodes}
                onClose={vi.fn()}
                onNext={onNext}
            />
        );

        fireEvent.click(screen.getByText('Pick app'));
        fireEvent.click(screen.getByRole('button', { name: 'Continue with My app' }));

        await waitFor(() => expect(onNext).toHaveBeenCalledWith(app));
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });

    it('does not report an onNext failure as a load failure', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        const app = { _id: 'app-1', name: 'My app' };
        fetchQuery.mockResolvedValue(app);
        const onNext = vi.fn(() => {
            throw new Error('next failed');
        });
        render(
            <ProcessEditorAddAppModalSelectApp
                userId="user-1"
                dataNodes={dataNodes}
                onNext={onNext}
                onClose={vi.fn()}
            />
        );

        fireEvent.click(screen.getByText('Pick app'));
        fireEvent.click(screen.getByRole('button', { name: 'Continue with My app' }));

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to continue with the selected app', {
                variant: 'error',
            })
        );
        expect(enqueueSnackbar).not.toHaveBeenCalledWith('Unable to load the selected app', expect.anything());
        consoleError.mockRestore();
    });
});
