import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { DatatypeEditApi } from '../hooks/useDatatypeEdit';
import DatatypeSettingsVisualizers from './DatatypeSettingsVisualizers';

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: [{ _id: 'registered-json-id', ui: 'json', name: 'JSON Viewer' }] }),
    queryOptions: (options: unknown) => options,
    QueryClient: class {},
}));
vi.mock('@/domains/datatype/datatypeQueries', () => ({ datatypeQueries: { visualizers: () => ({}) } }));
afterEach(cleanup);
it('offers a registered JSON viewer and selects its database ID', () => {
    const setVisualizerSelected = vi.fn();
    const editForm = { draft: { uis: [] }, setVisualizerSelected } as unknown as DatatypeEditApi;
    const { rerender } = render(<DatatypeSettingsVisualizers editForm={editForm} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'JSON Viewer' }));
    expect(setVisualizerSelected).toHaveBeenCalledWith('registered-json-id', true);
    rerender(
        <DatatypeSettingsVisualizers
            editForm={{ ...editForm, draft: { ...editForm.draft, uis: ['registered-json-id'] } }}
        />
    );
    expect(screen.getByRole('checkbox', { name: 'JSON Viewer' })).toBeChecked();
});
