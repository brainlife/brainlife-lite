import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import CollectionsTableHeaderFilter from './CollectionsTableHeaderFilter';

vi.mock('@/ui/Table/TableHeaderFilterAutocomplete', () => ({ default: () => <div>autocomplete</div> }));
vi.mock('@/ui/Table/TableHeaderFilterText', () => ({ default: () => <div>text</div> }));
vi.mock('./CollectionsTableHeaderFilterDatatypes', () => ({ default: () => <div>datatypes</div> }));

it.each([
    { id: 'Name', shown: ['autocomplete'] },
    { id: 'Authors', shown: ['text'] },
    { id: 'Datatypes', shown: ['datatypes'] },
    { id: 'Other', shown: [] },
])('offers the filter of the $id column', ({ id, shown }) => {
    const column = { id, getFilterValue: () => undefined };
    render(<CollectionsTableHeaderFilter column={column as never} table={{} as never} />);
    fireEvent.click(screen.getByRole('button'));
    expect(['autocomplete', 'text', 'datatypes'].filter((text) => screen.queryByText(text))).toEqual(shown);
});
