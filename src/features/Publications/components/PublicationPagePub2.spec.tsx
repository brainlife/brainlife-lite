import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationPagePub2 from './PublicationPagePub2';

const { enqueueSnackbar } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 'user-1' } } }) }));
vi.mock('@/domains/project/useProjectPrivileges', () => ({ default: () => ({ canEdit: false }) }));
vi.mock('@/components/Breadcrumbs', () => ({ default: () => null }));
vi.mock('@components/Markdown/Markdown', () => ({ default: () => null }));
vi.mock('@features/Publications/components/PublicationPageRelease', () => ({ default: () => null }));
vi.mock('@features/Publications/components/PublicationVisualizationViewer', () => ({ default: () => null }));
vi.mock('./PublicationPathTree', () => ({ default: () => null }));

const publication = { name: 'A study', create_date: '2024-01-01T00:00:00Z', doi: '10.1/abc', groups: [] };

function renderPage() {
    render(
        <MemoryRouter>
            <PublicationPagePub2 publication={publication as never} project={undefined} />
        </MemoryRouter>
    );
}

describe('PublicationPagePub2 citation copy', () => {
    beforeEach(() => enqueueSnackbar.mockReset());
    afterEach(() => vi.unstubAllGlobals());

    it('shows an error snackbar when the clipboard write fails', async () => {
        vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
        renderPage();

        fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to copy citation to clipboard', { variant: 'error' })
        );
    });

    it('copies the citation without an error', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', { clipboard: { writeText } });
        renderPage();

        fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

        await waitFor(() => expect(writeText).toHaveBeenCalledWith(expect.stringContaining('A study')));
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });
});
