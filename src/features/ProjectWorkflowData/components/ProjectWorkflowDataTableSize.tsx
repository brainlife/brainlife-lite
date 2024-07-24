import { IDataset } from '@/models/Dataset.model';
import { CellContext } from '@tanstack/react-table';
import prettyBytes from 'pretty-bytes';

export function ProjectWorkflowDataTableSizeCell({ row, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<number>();
    if (!value) return null;

    if (row.getIsExpanded() && row.depth === 0) {
        // is parent grouped row
        return `Total: ${prettyBytes(value)}`;
    } else {
        return prettyBytes(value);
    }
}
