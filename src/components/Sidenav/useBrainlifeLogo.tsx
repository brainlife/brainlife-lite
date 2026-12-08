import logo from '@/assets/logo.svg';
import logoOnDark from '@/assets/logo-on-dark.svg';
import { useColorScheme } from '@mui/material/styles';

/** The brainlife.io mark for the current color scheme (the dark variant has a light outline and trunk). */
function useBrainlifeLogo() {
    const { mode, systemMode } = useColorScheme();
    const resolvedMode = mode === 'system' ? systemMode : mode;
    return resolvedMode === 'dark' ? logoOnDark : logo;
}

export default useBrainlifeLogo;
