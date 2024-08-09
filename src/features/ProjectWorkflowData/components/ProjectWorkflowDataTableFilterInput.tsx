import { Box } from '@chakra-ui/react';
import { Column } from '@tanstack/react-table';
import InputDebounced from '../../../components/InputDebounced';
import { IDataset } from '../../../models/Dataset.model';
import { useCallback } from 'react';
import ProjectWorkflowDataTableFilterSelect from './ProjectWorkflowDataTableFilterSelect';

function ProjectWorkflowDataTableFilterInput({ column }: { column: Column<IDataset, unknown> }) {
    const columnFilterValue = column.getFilterValue();
    const { filterVariant } = column.columnDef.meta ?? {};

    const handleDebounedChange = useCallback(
        (val: string) => {
            column.setFilterValue(val);
        },
        [column]
    );

    const handleAutocompleteChange = useCallback(
        (val: string[]) => {
            column.setFilterValue(val);
        },
        [column]
    );

    if (filterVariant === 'range') {
        return <Box my="2">Range filter!</Box>;
    } else if (filterVariant === 'select-tags') {
        return (
            <Box my="2" h="32px">
                <ProjectWorkflowDataTableFilterSelect
                    onChange={handleAutocompleteChange}
                    value={(columnFilterValue ?? []) as string[]}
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

export default ProjectWorkflowDataTableFilterInput;
