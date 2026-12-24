import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import DatatypePageSidebar from './DatatypePageSidebar';

const samplesQuery = vi.hoisted(() => ({ value: {} as object }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => samplesQuery.value,
}));
vi.mock('@/features/Datatypes/components/DatatypeStandardsGovernance', () => ({ default: () => null }));
vi.mock('@/features/Datatypes/components/DatatypeUploadHints', () => ({ default: () => null }));

const EMPTY = 'No sample datasets';
const FAILED = 'Sample datasets could not be loaded.';

it.each([
    { state: 'the empty text', samples: [], query: { isLoading: true }, shown: [EMPTY] },
    { state: 'no sample while loading', samples: ['d1'], query: { isLoading: true }, shown: [] },
    { state: 'the ids under the error', samples: ['d1'], query: { isError: true }, shown: [FAILED, 'd1'] },
    { state: 'the names', samples: ['d1'], query: { data: [{ _id: 'd1', desc: 'Scan one' }] }, shown: ['Scan one'] },
])('shows $state', ({ samples, query, shown }) => {
    samplesQuery.value = { isLoading: false, isError: false, ...query };
    render(<DatatypePageSidebar datatype={{ samples } as never} />, { wrapper: MemoryRouter });
    expect([EMPTY, FAILED, 'd1', 'Scan one'].filter((text) => screen.queryByText(text))).toEqual(shown);
});
