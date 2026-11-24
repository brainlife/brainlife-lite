import { IconButton, Tooltip } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { Moon, Sun } from 'lucide-react';

function ColorModeToggle() {
    const { mode, setMode, systemMode } = useColorScheme();
    if (!mode) return null;

    const resolvedMode = mode === 'system' ? systemMode : mode;
    const isDark = resolvedMode === 'dark';
    const label = isDark ? 'Light mode' : 'Dark mode';

    return (
        <Tooltip title={label} placement="top">
            <IconButton
                size="small"
                aria-label={label}
                onClick={() => {
                    const nextMode = isDark ? 'light' : 'dark';
                    setMode(nextMode);
                    localStorage.setItem('chakra-ui-color-mode', nextMode);
                }}
            >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </IconButton>
        </Tooltip>
    );
}

export default ColorModeToggle;
