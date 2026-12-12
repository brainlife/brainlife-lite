import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import themeMui from '@/app/theme';
import ProjectPublications from './ProjectPublications';

const { queryState } = vi.hoisted(() => ({
    queryState: {
        data: {
            count: 1,
            pubs: [
                { _id: 'pub-1', name: 'Test publication', tags: ['test'], releases: [{ name: 'Release 1', sets: [] }] },
            ],
        },
        isLoading: false,
        isError: false,
    },
}));

vi.mock('@/domains/publication/publicationQueries', () => ({ publicationQueries: { byProjectId: vi.fn() } }));
vi.mock('@tanstack/react-query', () => ({ useQuery: () => queryState }));
vi.mock('./components/NewPublicationModal', () => ({ default: () => null }));

function renderTab() {
    return render(
        <MemoryRouter>
            <ThemeProvider theme={themeMui}>
                <ProjectPublications />
            </ThemeProvider>
        </MemoryRouter>
    );
}

describe('project publications tab', () => {
    beforeEach(() => {
        queryState.isLoading = false;
        queryState.isError = false;
        queryState.data = {
            count: 1,
            pubs: [
                { _id: 'pub-1', name: 'Test publication', tags: ['test'], releases: [{ name: 'Release 1', sets: [] }] },
            ],
        };
    });

    it('renders loading placeholders without a theme crash', () => {
        queryState.isLoading = true;
        const { container } = renderTab();
        expect(container.querySelectorAll('.MuiSkeleton-root')).toHaveLength(3);
    });

    it('renders publications and links to create and view them', () => {
        renderTab();
        expect(screen.getByRole('button', { name: 'Publication' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Test publication' })).toHaveAttribute('href', '/publications/pub-1');
        expect(screen.queryByRole('link', { name: 'Edit Publication' })).not.toBeInTheDocument();
        expect(screen.getByText('Release Release 1')).toBeInTheDocument();
    });

    it('renders an empty state', () => {
        queryState.data = { count: 0, pubs: [] };
        renderTab();
        expect(screen.getByText('No publications have been added yet.')).toBeInTheDocument();
    });

    it('renders a request error', () => {
        queryState.isError = true;
        renderTab();
        expect(screen.getByRole('alert')).toHaveTextContent('There was an error loading publications');
    });
});
