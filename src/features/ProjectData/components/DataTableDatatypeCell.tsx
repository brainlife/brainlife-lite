import Datatype from '@/components/Datatype';
import { IDataset } from '@/models/Dataset.model';
import { Box } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function DataTableDatypeCell({ column, row, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();

    if (!value) return null;

    const datatype = row.original;
    const hasGroupAnalysis = datatype.datatype?.groupAnalysis ?? false;
    const datatypeTags = datatype?.datatype_tags ?? [];

    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else {
        return (
            <Box>
                <Datatype
                    name={value}
                    supportsGroupAnalysis={hasGroupAnalysis}
                    datatypeTags={datatypeTags}
                    useShortName
                    annotations={[]}
                    displayMode="single-line-all"
                />
            </Box>
        );
    }
}

export default DataTableDatypeCell;
