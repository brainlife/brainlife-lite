import useGetResourceById from '@/hooks/useGetResourceById';
import { ITask } from '@/models/Instance.model';
import { Box, CircularProgress } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';

function ProcessesTableCellResource({ getValue }: PropsWithChildren<CellContext<ITask, string | undefined | null>>) {
    const resourceId = getValue();
    const { data: resource, isLoading } = useGetResourceById(resourceId ?? undefined);

    if (isLoading) {
        return <CircularProgress size={20} />;
    }

    return (
        <Box>
            <Box sx={{ whiteSpace: 'nowrap' }}>{resource?.name || ''}</Box>
        </Box>
    );
}

export default ProcessesTableCellResource;
