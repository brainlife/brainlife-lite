import { IDatatypeDisplay } from '@/components/DatatypeChakra';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box } from '@chakra-ui/react';
import { Column } from '@tanstack/react-table';
import { useCallback } from 'react';
import AppsTableHeaderFilterDatatypes, { IDatatypeDisplayWithId } from './AppsTableHeaderFilterDatatypes';
import AppsTableHeaderFilterSelectTags from './AppsTableHeaderFilterSelectTags';
import AppsTableHeaderFilterSelectType from './AppsTableHeaderFilterSelectType';

function AppsTableHeaderFilter({ column }: { column: Column<IBrainlifeLiteApp, unknown> }) {
    const columnFilterValue = column.getFilterValue();
    const { filterVariant } = column.columnDef.meta ?? {};

    const handleDebounedChange = useCallback(
        (val: string) => {
            column.setFilterValue(val);
        },
        [column]
    );

    const handleFilterChange = useCallback(
        (val: string[] | IDatatypeDisplay[] | string | null) => {
            if (val === null) {
                column.setFilterValue(undefined);
            } else {
                column.setFilterValue(val);
            }
        },
        [column]
    );

    if (filterVariant === 'select-tags') {
        return (
            <Box my="2">
                <AppsTableHeaderFilterSelectTags
                    onChange={handleFilterChange}
                    value={(columnFilterValue ?? []) as string[]}
                />
            </Box>
        );
    } else if (filterVariant === 'select-datatypes') {
        return (
            <Box my="2">
                <AppsTableHeaderFilterDatatypes
                    onChange={handleFilterChange}
                    value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                />
            </Box>
        );
    } else if (filterVariant === 'select-type') {
        return (
            <Box my="2">
                <AppsTableHeaderFilterSelectType
                    onChange={handleFilterChange}
                    value={(columnFilterValue ?? '') as string}
                />
            </Box>
        );
    } else {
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
    }
}

export default AppsTableHeaderFilter;
