import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, IconButton, Skeleton, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import usePlaygroundSidePanelState from '../hooks/usePlaygroundSidePanelState';

function SidePanelContentsDataset({ datatypeId }: { datatypeId: string | undefined }) {
    const { data, isLoading, isError } = useGetDataTypeById(datatypeId);
    const { close } = usePlaygroundSidePanelState();
    if (isLoading) {
        return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (isError) {
        return (
            <Typography variant="body2" color="warning">
                There was an error
            </Typography>
        );
    }
    return (
        <Box sx={{ padding: '1rem', width: '100%', overflow: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.primary">
                    {data?.name}
                </Typography>
                <IconButton onClick={() => close()}>
                    <XIcon size={20} color="red" />
                </IconButton>
            </Box>
        </Box>
    );
}

export default SidePanelContentsDataset;
