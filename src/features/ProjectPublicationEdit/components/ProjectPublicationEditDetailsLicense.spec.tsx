import { ChakraProvider } from '@chakra-ui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectPublicationEditDetailsLicense from './ProjectPublicationEditDetailsLicense';

const { mockMutate, publication } = vi.hoisted(() => ({
    mockMutate: vi.fn(),
    publication: { license: 'ccby.40' as string | undefined },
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

function editor() {
    return (
        <MemoryRouter initialEntries={['/publications/publication-1/edit']}>
            <Routes>
                <Route path="/publications/:publicationId/edit" element={
                    <ChakraProvider><ProjectPublicationEditDetailsLicense /></ChakraProvider>
                } />
            </Routes>
        </MemoryRouter>
    );
}

describe('publication license selection', () => {
    beforeEach(() => {
        publication.license = 'ccby.40';
        mockMutate.mockReset();
    });

    it('saves an empty license and reflects the cleared server value', () => {
        const { rerender } = render(editor());
        expect(screen.getByRole('combobox')).toHaveValue('ccby.40');
        fireEvent.change(screen.getByRole('combobox'), { target: { value: '' } });
        expect(mockMutate).toHaveBeenCalledWith(
            { _id: 'publication-1', license: '' },
            expect.any(Object)
        );
        publication.license = '';
        rerender(editor());
        expect(screen.getByRole('combobox')).toHaveValue('');
        expect(screen.getByRole('option', { name: 'No License', selected: true })).toBeInTheDocument();
        expect(screen.getByText('No license')).toBeInTheDocument();
    });

    it('shows No License for publications without a license', () => {
        publication.license = undefined;
        render(editor());
        expect(screen.getByRole('combobox')).toHaveValue('');
        expect(screen.getByRole('option', { name: 'No License', selected: true })).toBeInTheDocument();
    });
});
