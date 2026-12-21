import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import DataTableHeaderFilter from './DataTableHeaderFilter';
import type { DataTableColumn, DataTableInstance } from './useDataTableState';

vi.mock('@/ui/Table/TableHeaderFilter', () => ({
    default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/ui/Table/TableHeaderFilterAutocomplete', () => ({ default: () => 'autocomplete' }));
vi.mock('@/ui/Table/TableHeaderFilterText', () => ({ default: () => 'text' }));
vi.mock('@/ui/Table/TableHeaderFilterDate', () => ({ default: () => 'date' }));
vi.mock('./DataTableHeaderFilterDatatypes', () => ({ default: () => 'datatypes' }));
vi.mock('./DataTableHeaderFilterAnnotations', () => ({ default: () => 'annotations' }));

afterEach(cleanup);

it.each([
    ['Subject / Session', 'autocomplete'],
    ['Datatype', 'datatypes'],
    ['Source', 'text'],
    ['Created', 'date'],
    ['Annotations', 'annotations'],
    ['Status', ''],
])('filters the %s column with "%s"', (columnId, filterInput) => {
    const { container } = render(
        <DataTableHeaderFilter table={{} as DataTableInstance} column={{ id: columnId } as DataTableColumn} />
    );
    expect(container).toHaveTextContent(new RegExp(`^${filterInput}$`));
});
