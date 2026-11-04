import SidenavListButton from '@/components/Sidenav/SidenavListButton';
import { useColorScheme } from '@mui/material/styles';
import { Moon, Sun } from 'lucide-react';

function ColorModeToggle({ sidenavExpanded }: { sidenavExpanded: boolean }) {
    const { mode, setMode, systemMode } = useColorScheme();
    if (!mode) return null;

    const resolvedMode = mode === 'system' ? systemMode : mode;
    const isDark = resolvedMode === 'dark';

    return (
        <SidenavListButton
            sidenavExpanded={sidenavExpanded}
            name={isDark ? 'Light mode' : 'Dark mode'}
            icon={isDark ? <Sun size={15} /> : <Moon size={15} />}
            onClick={() => {
                const nextMode = isDark ? 'light' : 'dark';
                setMode(nextMode);
                localStorage.setItem('chakra-ui-color-mode', nextMode);
            }}
        />
    );
}

export default ColorModeToggle;
