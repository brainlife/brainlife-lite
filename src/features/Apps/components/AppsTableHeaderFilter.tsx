import { IDatatypeDisplay } from '@/components/Datatype';
import InputDebounced from '@/components/InputDebounced';
import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box } from '@chakra-ui/react';
import { Column } from '@tanstack/react-table';
import { useCallback } from 'react';
import AppsTableHeaderFilterSelectDatatypes, { IDatatypeDisplayWithId } from './AppsTableHeaderFilterSelectDatatypes';
import AppsTableHeaderFilterSelectTags from './AppsTableHeaderFilterSelectTags';

function AppsTableHeaderFilter({ column }: { column: Column<IBrainlifeLiteApp, unknown> }) {
    const columnFilterValue = column.getFilterValue();
    const { filterVariant } = column.columnDef.meta ?? {};

    const handleDebounedChange = useCallback(
        (val: string) => {
            column.setFilterValue(val);
        },
        [column]
    );

    const handleAutocompleteChange = useCallback(
        (val: string[] | IDatatypeDisplay[]) => {
            column.setFilterValue(val);
        },
        [column]
    );

    if (filterVariant === 'range') {
        return <Box my="2">Range filter!</Box>;
    } else if (filterVariant === 'select-tags') {
        return (
            <Box my="2" h="32px">
                <AppsTableHeaderFilterSelectTags
                    onChange={handleAutocompleteChange}
                    value={(columnFilterValue ?? []) as string[]}
                />
            </Box>
        );
    } else if (filterVariant === 'select-datatypes') {
        return (
            <Box my="2" h="32px">
                <AppsTableHeaderFilterSelectDatatypes
                    onChange={handleAutocompleteChange}
                    value={(columnFilterValue ?? []) as IDatatypeDisplayWithId[]}
                />
            </Box>
        );
    } else {
        return (
            <Box my="2" width="100%" h="32px">
                <InputDebounced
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
