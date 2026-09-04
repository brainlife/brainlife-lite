import { ChakraProvider } from '@chakra-ui/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProjectPublicationEdit from './ProjectPublicationEdit';

const publication = vi.hoisted(() => ({
    _id: 'publication-1',
    slug: 'sample-publication',
    name: 'Sample publication',
    project: 'project-1',
    groups: [{ name: 'Group 1' }],
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: publication, isLoading: false, isError: false }),
}));

vi.mock('@/hooks/publicationQueries', () => ({
    publicationQueries: { detail: vi.fn() },
}));

vi.mock('@/hooks/useProjectPrivileges', () => ({
    default: () => ({ canEdit: true, isLoading: false }),
}));

vi.mock('@features/ProjectPublicationEdit/components/ProjectPublicationEditDetails', () => ({
    default: ({ section, onDirtyChange }: { section: string; onDirtyChange: (value: boolean) => void }) => (
        <div>
            <span>{section} workspace</span>
            <button type="button" onClick={() => onDirtyChange(true)}>
                Make draft dirty
            </button>
        </div>
    ),
}));

vi.mock('@features/ProjectPublicationEdit/components/ProjectPublicationEditReleases', () => ({
    default: () => <div>Releases workspace</div>,
}));

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/edit?section=appearance']}>
            <ChakraProvider>
                <Routes>
                    <Route path="/edit" element={<ProjectPublicationEdit />} />
                    <Route path="/publications/:publicationId" element={<div>Publication view</div>} />
                </Routes>
            </ChakraProvider>
        </MemoryRouter>
    );
}

describe('ProjectPublicationEdit unsaved navigation', () => {
    it('cancels or discards section navigation and protects publication view navigation', async () => {
        renderPage();

        expect(screen.getByText('appearance workspace')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Make draft dirty' }));
        fireEvent.click(screen.getByRole('button', { name: /Publication Details & credits/ }));

        expect(screen.getByRole('heading', { name: 'Discard unsaved changes?' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        await waitFor(() =>
            expect(screen.queryByRole('heading', { name: 'Discard unsaved changes?' })).not.toBeInTheDocument()
        );
        expect(screen.getByText('appearance workspace')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /Publication Details & credits/ }));
        fireEvent.click(screen.getByRole('button', { name: 'Discard changes' }));
        await waitFor(() => expect(screen.getByText('publication workspace')).toBeInTheDocument());
        await waitFor(() =>
            expect(screen.queryByRole('heading', { name: 'Discard unsaved changes?' })).not.toBeInTheDocument()
        );

        fireEvent.click(screen.getByRole('button', { name: 'Make draft dirty' }));
        fireEvent.click(screen.getByRole('button', { name: 'View publication' }));
        expect(screen.getByRole('heading', { name: 'Discard unsaved changes?' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Discard changes' }));

        await waitFor(() => expect(screen.getByText('Publication view')).toBeInTheDocument());
    });
});
