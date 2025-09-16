import AppsTableHeaderFilterDatatypes, {
    IDatatypeDisplayWithId,
} from '@/features/Apps/components/AppsTableHeaderFilterDatatypes';
import AppsTableHeaderFilterSelectTags from '@/features/Apps/components/AppsTableHeaderFilterSelectTags';
import AppsTableHeaderFilterType from '@/features/Apps/components/AppsTableHeaderFilterType';
import CollectionsDataTableFilterDatatypes from '@/features/Collection/components/CollectionsDataTableFilterDatatypes';
import CollectionsDataTableFilterTags from '@/features/Collection/components/CollectionsDataTableFilterTags';
import CollectionsTableFilterDatatypes from '@/features/Collections/components/CollectionsTableFilterDatatypes';
import DataTableHeaderFilterDatatypes from '@/features/ProjectData/components/DataTableHeaderFilterDatatypes';
import DataTableFilterTags from '@/features/ProjectData/components/DataTableFilterTags';
import { Box } from '@mui/material';
import { Column, RowData } from '@tanstack/react-table';
import { useCallback } from 'react';
import InputDebounced from './InputDebounced';

//allows us to define custom properties for our columns
declare module '@tanstack/react-table' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface ColumnMeta<TData extends RowData, TValue> {
        filterVariant?:
            | 'text'
            | 'select-type'
            | 'data-select-tags'
            | 'data-select-datatypes'
            | 'app-select-datatypes'
            | 'app-select-tags'
            | 'collection-select-datatypes'
            | 'collection-data-table-select-datatypes'
            | 'collection-data-table-select-tags';
    }
}

function TableFilterHeader({ column }: { column: Column<any, unknown> }) {
    const columnFilterValue = column.getFilterValue();
    const { filterVariant } = column.columnDef.meta ?? {};

    const handleDebounedChange = useCallback(
        (val: string) => {
            column.setFilterValue(val);
        },
        [column]
    );

    const handleTagsFilterChange = useCallback(
        (val: string[]) => {
            column.setFilterValue(val);
        },
        [column]
    );

    const handleSelectDatatypes = useCallback(
        (val: IDatatypeDisplayWithId[]) => {
            column.setFilterValue(val);
        },
        [column]
    );

    const handleSelectType = useCallback(
        (val: string | null) => {
            if (val === null) {
                column.setFilterValue(undefined);
            } else {
                column.setFilterValue(val);
            }
        },
        [column]
    );

    switch (filterVariant) {
        case 'app-select-tags':
            return (
                <Box sx={{ my: '0.5rem' }}>
                    {/* <AppsTableHeaderFilterSelectTags
                        onChange={handleTagsFilterChange}
                        value={(columnFilterValue ?? []) as string[]}
                    /> */}
                </Box>
            );
        case 'data-select-tags':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <DataTableFilterTags
                        onChange={handleTagsFilterChange}
                        value={(columnFilterValue ?? []) as string[]}
                    /> */}
                </Box>
            );
        case 'app-select-datatypes':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <AppsTableHeaderFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                    /> */}
                </Box>
            );
        case 'data-select-datatypes':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <DataTableFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                    /> */}
                </Box>
            );
        case 'collection-select-datatypes':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <CollectionsTableFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                    /> */}
                </Box>
            );
        case 'collection-data-table-select-datatypes':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <CollectionsDataTableFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={columnFilterValue as IDatatypeDisplayWithId[]}
                    /> */}
                </Box>
            );
        case 'collection-data-table-select-tags':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <CollectionsDataTableFilterTags
                        onChange={handleTagsFilterChange}
                        value={columnFilterValue as string[]}
                    /> */}
                </Box>
            );
        case 'select-type':
            return (
                <Box sx={{ margin: '0.5rem 0' }}>
                    {/* <AppsTableHeaderFilterSelectType
                        onChange={handleSelectType}
                        value={(columnFilterValue ?? '') as string}
                    /> */}
                </Box>
            );
        case 'text':
            return (
                <Box sx={{ margin: '0.5rem 0', height: '32px', width: '100%' }}>
                    {/* <InputDebounced
                        type="text"
                        placeholder="search..."
                        value={(columnFilterValue ?? '') as string}
                        onDebouncedChange={handleDebounedChange}
                    /> */}
                </Box>
            );
        default:
            return <Box height="32px" margin="0.5rem 0" width="100%"></Box>;
    }
}

export default TableFilterHeader;
