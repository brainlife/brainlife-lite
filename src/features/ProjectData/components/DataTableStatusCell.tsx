import { DatasetStatusToColor } from '@/models/Dataset.model';
import { EDatasetStatus } from '@/models/Dataset.model';
import { IDataset } from '@/models/Dataset.model';
import { CircularProgress, Tooltip } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { Database } from 'lucide-react';

function DataTableStatusCell({
    getValue,
    row,
}: CellContext<IDataset, EDatasetStatus.ARCHIVED | EDatasetStatus.FAILED | EDatasetStatus.STORING>) {
    const status = getValue();

    if (row.getIsGrouped()) {
        return null;
    }

    if (status === EDatasetStatus.STORING) {
        return <CircularProgress size={10} />;
    }

    const color = DatasetStatusToColor[status]?.color ?? 'var(--mui-palette-grey-400)';

    return (
        <Tooltip title={status} placement="right">
            <Database size={12} color={color} />
        </Tooltip>
    );
}

export default DataTableStatusCell;
