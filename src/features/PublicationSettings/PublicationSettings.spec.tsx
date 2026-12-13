import themeMui from '@/app/theme';
import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationSettings from './PublicationSettings';

const { mockMutate, publication } = vi.hoisted(() => ({
    mockMutate: vi.fn(),
    publication: {
        _id: 'publication-1',
        slug: 'sample-publication',
        name: 'Sample publication',
        desc: 'Short description',
        authors: [{ sub: 101 }],
        project: 'project-1',
        groups: [{ name: 'Group 1' }],
    },
}));

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { jwt: 'token', payload: { sub: 'user-1' } }, refreshJwt: vi.fn() }),
}));
vi.mock('@tanstack/react-query', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@tanstack/react-query')>();
    return {
        ...actual,
        useQuery: () => ({ data: publication, isLoading: false, isError: false }),
    };
});

vi.mock('@/domains/publication/publicationQueries', () => ({
    publicationQueries: { detail: vi.fn() },
}));

vi.mock('@/domains/project/useProjectPrivileges', () => ({
    default: () => ({ canEdit: true, isLoading: false }),
}));

vi.mock('@/domains/publication/useUpdatePublicationById', () => ({
    default: () => ({ mutate: mockMutate, isPending: false }),
}));

vi.mock('@/features/PublicationSettings/components/PublicationSettingsAppearance', () => ({
    default: ({ onPublicationChange }: { onPublicationChange: (value: typeof publication) => void }) => (
        <div>
            <span>hero workspace</span>
            <button type="button" onClick={() => onPublicationChange({ ...publication, slug: 'changed-slug' })}>
                Make draft dirty
            </button>
        </div>
    ),
}));

vi.mock('@/features/PublicationSettings/components/PublicationSettingsGroups', () => ({
    default: ({ onPublicationChange }: { onPublicationChange: (value: typeof publication) => void }) => (
        <button
            type="button"
            onClick={() => onPublicationChange({ ...publication, groups: [{ name: 'Renamed group' }] })}
        >
            Edit group
        </button>
    ),
}));

vi.mock('@/features/PublicationSettings/components/PublicationSettingsReleases', () => ({
    default: () => <div>Releases workspace</div>,
}));

function renderPage(initialEntry = '/edit?section=appearance') {
    render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <ThemeProvider theme={themeMui}>
                <SnackbarProvider>
                    <Routes>
                        <Route path="/edit" element={<PublicationSettings />} />
                        <Route path="/publications/:publicationId" element={<div>Publication view</div>} />
                    </Routes>
                </SnackbarProvider>
            </ThemeProvider>
        </MemoryRouter>
    );
}

describe('PublicationSettings unsaved navigation', () => {
    it('switches sections without a discard prompt and leaves on cancel', async () => {
        renderPage();

        expect(screen.getByText('hero workspace')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Make draft dirty' }));
        fireEvent.click(screen.getByRole('button', { name: 'Details' }));

        expect(screen.queryByRole('heading', { name: /Discard unsaved changes\?/ })).not.toBeInTheDocument();
        await waitFor(() => expect(screen.getByText('Basic information')).toBeInTheDocument());

        fireEvent.click(screen.getByRole('button', { name: 'Appearance' }));
        expect(screen.getByText('hero workspace')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(screen.getByText('Publication view')).toBeInTheDocument());
    });
});

describe('PublicationSettings funding sources', () => {
    it('offers NIH, NSF, DOE, and DOD as funder choices', async () => {
        renderPage('/edit?section=details');

        fireEvent.click(await screen.findByRole('button', { name: 'Funding source' }));
        fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Funder' }));

        expect(screen.getByRole('option', { name: 'NIH' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'NSF' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'DOE' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'DOD' })).toBeInTheDocument();
    });
});

describe('PublicationSettings details save', () => {
    const savedDetails = {
        name: publication.name,
        desc: publication.desc,
        authors: [...publication.authors],
    };

    beforeEach(() => {
        mockMutate.mockReset();
        mockMutate.mockImplementation((_changes, options) => options?.onSuccess());
        publication.name = savedDetails.name;
        publication.desc = savedDetails.desc;
        publication.authors = [...savedDetails.authors];
    });

    it('enables saving after an edit and blocks save when title or subtitle is cleared', async () => {
        renderPage('/edit?section=details');

        const saveButton = screen.getByRole('button', { name: 'Save Changes' });
        expect(saveButton).toBeDisabled();
        expect(screen.queryByText('Title is required')).not.toBeInTheDocument();

        const title = screen.getByRole('textbox', { name: 'Title' });
        fireEvent.change(title, { target: { value: 'Updated title' } });
        expect(saveButton).toBeEnabled();
        fireEvent.click(saveButton);

        expect(mockMutate).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: 'publication-1',
                name: 'Updated title',
                desc: 'Short description',
                authors: ['101'],
            }),
            expect.objectContaining({ onSuccess: expect.any(Function), onError: expect.any(Function) })
        );
        await waitFor(() => expect(saveButton).toBeDisabled());

        fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: '  ' } });
        expect(screen.getByText('Title is required')).toBeInTheDocument();
        expect(saveButton).toBeDisabled();

        fireEvent.change(screen.getByRole('textbox', { name: 'Subtitle' }), { target: { value: '' } });
        expect(screen.getByText('Subtitle is required')).toBeInTheDocument();
        expect(saveButton).toBeDisabled();
    });

    it('requires at least one author before saving', () => {
        publication.authors = [];
        renderPage('/edit?section=details');

        expect(screen.getByText('Authors are required')).toBeInTheDocument();
        fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: 'Updated title' } });
        expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
    });
});

describe('PublicationSettings group save', () => {
    beforeEach(() => {
        mockMutate.mockReset();
        mockMutate.mockImplementation((_changes, options) => options.onSuccess());
    });

    it('enables saving only after an edit and returns to a clean state after success', async () => {
        renderPage('/edit?section=groups');

        const saveButton = screen.getByRole('button', { name: 'Save Changes' });
        expect(saveButton).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: 'Edit group' }));

        expect(saveButton).toBeEnabled();
        fireEvent.click(saveButton);

        expect(mockMutate).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: 'publication-1',
                groups: [expect.objectContaining({ name: 'Renamed group' })],
            }),
            expect.objectContaining({ onSuccess: expect.any(Function), onError: expect.any(Function) })
        );
        await waitFor(() => expect(saveButton).toBeDisabled());
    });
});
