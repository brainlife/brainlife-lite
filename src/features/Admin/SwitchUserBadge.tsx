import { exitSwitchUser, isSwitchUserActive } from './switchUser.helpers';
import { Chip, Tooltip } from '@mui/material';
import { Shield } from 'lucide-react';
import { useState } from 'react';

function SwitchUserBadge() {
    const [isSwitchUserSession] = useState(() => isSwitchUserActive());

    if (!isSwitchUserSession) return null;

    const handleExit = () => {
        if (!exitSwitchUser()) return;
        window.location.href = '/';
    };

    return (
        <Tooltip title="Viewing as another user. Click to restore your admin session.">
            <Chip
                icon={<Shield size={16} />}
                label="Admin mode"
                color="warning"
                onClick={handleExit}
                sx={{
                    color: 'primary.contrastText',
                    position: 'fixed',
                    top: 16,
                    right: 16,
                    zIndex: (theme) => theme.zIndex.tooltip,
                    boxShadow: 2,
                    fontWeight: 500,
                    cursor: 'pointer',
                }}
            />
        </Tooltip>
    );
}

export default SwitchUserBadge;
