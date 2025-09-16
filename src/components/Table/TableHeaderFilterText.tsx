import InputDebounced from '@/components/InputDebounced';
import { Column } from '@tanstack/react-table';

function TableHeaderFilterText<T>({ column }: { column: Column<T, unknown> }) {
    return (
        <InputDebounced
            size="small"
            value={column.getFilterValue() as string}
            placeholder="search..."
            sx={{ padding: '6px', minWidth: '180px' }}
            slotProps={{
                input: { sx: { fontSize: '12px' } },
            }}
            onDebouncedChange={column.setFilterValue}
        />
    );
}

export default TableHeaderFilterText;
