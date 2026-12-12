import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataTableAction } from './DataTableAction';
import type { DataTableCellContext } from '../hooks/useDataTableState';

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: undefined }),
}));
vi.mock('@/domains/dataset/VisualizeDatatypeButton', () => ({ default: () => null }));

const context = {
    row: { original: { _id: 'dataset-1', datatype: 'datatype-1' }, getIsGrouped: () => false },
    table: { options: { data: [] } },
} as unknown as DataTableCellContext;

describe('DataTableAction', () => {
    it('opens the supplied add-to-process dialog for the row dataset', () => {
        const AddToProcessDialog = vi.fn(({ datasetIds }: { datasetIds: string[] }) => <p>{datasetIds.join()}</p>);
        render(<DataTableAction {...context} AddToProcessDialog={AddToProcessDialog} />);
        expect(screen.queryByText('dataset-1')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Add to process' }));
        expect(screen.getByText('dataset-1')).toBeInTheDocument();
    });

    it('hides the add-to-process button when no dialog is supplied', () => {
        render(<DataTableAction {...context} />);
        expect(screen.getByRole('button', { name: 'Visualize' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add to process' })).toBeNull();
    });
});
