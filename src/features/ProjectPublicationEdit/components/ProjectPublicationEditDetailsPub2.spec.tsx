import { ChakraProvider } from '@chakra-ui/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectPublicationEditDetailsPub2 from './ProjectPublicationEditDetailsPub2';

const { mockMutate, publication } = vi.hoisted(() => ({
    mockMutate: vi.fn(),
    publication: {
        _id: 'publication-1',
        slug: 'sample-publication',
        groups: [{ name: 'Group 1' }],
    },
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: publication }),
}));

vi.mock('@/hooks/publicationQueries', () => ({
    publicationQueries: { detail: vi.fn() },
}));

vi.mock('@hooks/useUpdatePublicationById', () => ({
    default: () => ({ mutate: mockMutate, isPending: false }),
}));

vi.mock('@features/ProjectPublication/components/Pub2FieldsEditor', () => ({
    default: ({ onPublicationChange }: { onPublicationChange: (value: typeof publication) => void }) => (
        <button
            type="button"
            onClick={() => onPublicationChange({ ...publication, groups: [{ name: 'Renamed group' }] })}
        >
            Edit group
        </button>
    ),
}));

function renderEditor(onDirtyChange = vi.fn()) {
    render(
        <MemoryRouter initialEntries={['/publications/publication-1/edit']}>
            <Routes>
                <Route
                    path="/publications/:publicationId/edit"
                    element={
                        <ChakraProvider>
                            <ProjectPublicationEditDetailsPub2 section="groups" onDirtyChange={onDirtyChange} />
                        </ChakraProvider>
                    }
                />
            </Routes>
        </MemoryRouter>
    );
}

describe('ProjectPublicationEditDetailsPub2 save state', () => {
    beforeEach(() => {
        mockMutate.mockReset();
        mockMutate.mockImplementation((_changes, options) => options.onSuccess());
    });

    it('enables saving only after an edit and returns to a clean state after success', async () => {
        const onDirtyChange = vi.fn();
        renderEditor(onDirtyChange);

        const saveButton = screen.getByRole('button', { name: 'Save all group changes' });
        expect(screen.getByText('All changes saved')).toBeInTheDocument();
        expect(saveButton).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: 'Edit group' }));

        expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
        expect(saveButton).toBeEnabled();
        expect(onDirtyChange).toHaveBeenLastCalledWith(true);

        fireEvent.click(saveButton);

        expect(mockMutate).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: 'publication-1',
                groups: [expect.objectContaining({ name: 'Renamed group' })],
            }),
            expect.objectContaining({ onSuccess: expect.any(Function), onError: expect.any(Function) })
        );
        await waitFor(() => expect(screen.getByText('All changes saved')).toBeInTheDocument());
        expect(saveButton).toBeDisabled();
        expect(onDirtyChange).toHaveBeenLastCalledWith(false);
    });
});
