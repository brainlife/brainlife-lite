import AppsTableHeaderFilterDatatypes, {
    IDatatypeDisplayWithId,
} from '@/features/Apps/components/AppsTableHeaderFilterDatatypes';
import AppsTableHeaderFilterSelectTags from '@/features/Apps/components/AppsTableHeaderFilterSelectTags';
import AppsTableHeaderFilterSelectType from '@/features/Apps/components/AppsTableHeaderFilterSelectType';
import CollectionsDataTableFilterDatatypes from '@/features/Collection/components/CollectionsDataTableFilterDatatypes';
import CollectionsDataTableFilterTags from '@/features/Collection/components/CollectionsDataTableFilterTags';
import CollectionsTableFilterDatatypes from '@/features/Collections/components/CollectionsTableFilterDatatypes';
import DataTableFilterDatatypes from '@/features/ProjectWorkflowData/components/DataTableFilterDatatypes';
import DataTableFilterTags from '@/features/ProjectWorkflowData/components/DataTableFilterTags';
import { Box } from '@chakra-ui/react';
import { Column, RowData } from '@tanstack/react-table';
import { useCallback } from 'react';
import InputDebouncedChakra from './InputDebouncedChakra';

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
                <Box my="2">
                    <AppsTableHeaderFilterSelectTags
                        onChange={handleTagsFilterChange}
                        value={(columnFilterValue ?? []) as string[]}
                    />
                </Box>
            );
        case 'data-select-tags':
            return (
                <Box my="2">
                    <DataTableFilterTags
                        onChange={handleTagsFilterChange}
                        value={(columnFilterValue ?? []) as string[]}
                    />
                </Box>
            );
        case 'app-select-datatypes':
            return (
                <Box my="2">
                    <AppsTableHeaderFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                    />
                </Box>
            );
        case 'data-select-datatypes':
            return (
                <Box my="2">
                    <DataTableFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                    />
                </Box>
            );
        case 'collection-select-datatypes':
            return (
                <Box my="2">
                    <CollectionsTableFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                    />
                </Box>
            );
        case 'collection-data-table-select-datatypes':
            return (
                <Box my="2">
                    <CollectionsDataTableFilterDatatypes
                        onChange={handleSelectDatatypes}
                        value={columnFilterValue as IDatatypeDisplayWithId[]}
                    />
                </Box>
            );
        case 'collection-data-table-select-tags':
            return (
                <Box my="2">
                    <CollectionsDataTableFilterTags
                        onChange={handleTagsFilterChange}
                        value={columnFilterValue as string[]}
                    />
                </Box>
            );
        case 'select-type':
            return (
                <Box my="2">
                    <AppsTableHeaderFilterSelectType
                        onChange={handleSelectType}
                        value={(columnFilterValue ?? '') as string}
                    />
                </Box>
            );
        case 'text':
            return (
                <Box my="2" width="100%" h="32px">
                    <InputDebouncedChakra
                        type="text"
                        size="sm"
                        bgColor="currBgColor"
                        placeholder="search..."
                        value={(columnFilterValue ?? '') as string}
                        onDebouncedChange={handleDebounedChange}
                    />
                </Box>
            );
        default:
            return <Box h="32px" my="8px" w="100%"></Box>;
    }
}

export default TableFilterHeader;
