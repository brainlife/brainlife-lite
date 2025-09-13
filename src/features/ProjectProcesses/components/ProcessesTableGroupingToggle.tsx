import { ITask } from '@/models/Instance.model';
import { FormControlLabel, Switch } from '@mui/material';
import { Table } from '@tanstack/react-table';

interface ProcessesTableGroupingToggleProps {
    table: Table<ITask>;
    numVisibleRows: number;
    numTotalRows: number;
}

function ProcessesTableGroupingToggle({ table }: ProcessesTableGroupingToggleProps) {
    const isGrouped = table.getState().grouping.length > 0;

    const handleGroupingToggle = () => {
        table.resetRowSelection();

        if (isGrouped) {
            table.setGrouping([]);
        } else {
            table.setGrouping(['Subject / Session']);
        }
    };

    return (
        <FormControlLabel
            control={<Switch checked={isGrouped} onChange={handleGroupingToggle} size="small" />}
            label="Group by Subject / Session"
            slotProps={{
                typography: { sx: { fontSize: '12px' } },
            }}
        />
    );
}

export default ProcessesTableGroupingToggle;
