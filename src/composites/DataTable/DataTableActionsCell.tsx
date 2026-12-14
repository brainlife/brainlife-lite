import { DataTableAction, type AddToProcessDialogComponent } from './DataTableAction';
import type { DataTableCellContext } from './useDataTableState';

export function createDataTableActionsCell(AddToProcessDialog?: AddToProcessDialogComponent) {
    return function DataTableActionsCell(context: DataTableCellContext) {
        return <DataTableAction {...context} AddToProcessDialog={AddToProcessDialog} />;
    };
}
