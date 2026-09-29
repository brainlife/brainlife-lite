import { Box, Button } from '@mui/material';
import { X } from 'lucide-react';
import type { BossDBSelectedChannel } from '../hooks/useBossDBTableState';
import BossDBCopyToProjectButton from './BossDBCopyToProjectButton';

function BossDBTableActions({
    selectedChannels,
    disabled,
    onClearSelection,
}: {
    selectedChannels: BossDBSelectedChannel[];
    disabled: boolean;
    onClearSelection: () => void;
}) {
    if (selectedChannels.length === 0 || disabled) return null;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <BossDBCopyToProjectButton selectedChannels={selectedChannels} />
            <Button variant="text" size="small" startIcon={<X size={14} />} onClick={onClearSelection}>
                Clear selection
            </Button>
        </Box>
    );
}

export default BossDBTableActions;
