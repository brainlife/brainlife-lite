import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CopyToProjectForm from './CopyToProjectForm';

const { enqueueSnackbar } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));

vi.mock('./UserProjectsSelector', () => ({ default: () => null }));

describe('CopyToProjectForm', () => {
    beforeEach(() => {
        enqueueSnackbar.mockReset();
    });

    it('shows an error snackbar when the copy callback rejects', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('copy failed');
        const onCopyToNewProject = vi.fn().mockRejectedValue(error);
        render(
            <CopyToProjectForm
                defaultMode="new"
                userId="u1"
                defaultName="Name"
                defaultDescription="Description"
                onCancel={vi.fn()}
                onCopyToNewProject={onCopyToNewProject}
                onCopyToExistingProject={vi.fn()}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to copy to project', { variant: 'error' })
        );
        expect(consoleError).toHaveBeenCalledWith(error);
        consoleError.mockRestore();
        expect(onCopyToNewProject).toHaveBeenCalledWith({ name: 'Name', desc: 'Description' });
    });

    it('does not show an error when the copy callback succeeds', async () => {
        const onCopyToNewProject = vi.fn().mockResolvedValue(undefined);
        render(
            <CopyToProjectForm
                defaultMode="new"
                userId="u1"
                defaultName="Name"
                defaultDescription="Description"
                onCancel={vi.fn()}
                onCopyToNewProject={onCopyToNewProject}
                onCopyToExistingProject={vi.fn()}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

        await waitFor(() => expect(onCopyToNewProject).toHaveBeenCalled());
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });
});
