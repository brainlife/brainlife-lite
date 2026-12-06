import { type Theme, useColorScheme, useTheme } from '@mui/material/styles';

/**
 * The theme with `palette` resolved for the active light/dark scheme. With CSS variables enabled
 * `useTheme().palette` always holds the light scheme, which plotly (it needs real colours) would not follow.
 */
export default function useSchemeTheme(): Theme {
    const theme = useTheme();
    const { mode, systemMode } = useColorScheme();
    const scheme = mode === 'system' ? systemMode : mode;
    const schemes = (theme as unknown as { colorSchemes?: Record<string, { palette: Theme['palette'] }> }).colorSchemes;
    const palette = scheme ? schemes?.[scheme]?.palette : undefined;
    return palette ? ({ ...theme, palette } as Theme) : theme;
}
