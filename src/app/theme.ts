import { colors } from '@mui/material';
import { grey } from '@mui/material/colors';
import { createTheme, PaletteColor, Theme } from '@mui/material/styles';
import { appFontFamily } from './appFont';
import { statusColors } from '@/domains/task/Task.consts';

declare module '@mui/material/styles' {
    interface TypographyVariants {
        monospace: string;
        data: React.CSSProperties;
    }

    interface TypographyVariantsOptions {
        monospace?: string;
        data?: React.CSSProperties;
    }

    interface Palette {
        brand: typeof brandColors;
        nav: string;
        surfaceMuted: string;
        surfaceMutedHover: string;
        datatypeTag: { bg: string; fg: string };
    }

    interface PaletteOptions {
        brand?: typeof brandColors;
        nav?: string;
        surfaceMuted?: string;
        surfaceMutedHover?: string;
        datatypeTag?: { bg: string; fg: string };
    }
}

declare module '@mui/material/Typography' {
    interface TypographyPropsVariantOverrides {
        data: true;
    }
}

declare module '@mui/material/Paper' {
    interface PaperPropsVariantOverrides {
        paper: true;
    }
}

// Type scale: body2 for controls (inputs, buttons, tabs), data for table / list / panel content,
// caption for small labels and chips. Prefer these variants over a literal fontSize.
const sharedTypography = {
    fontFamily: appFontFamily,
    monospace: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    h1: { fontSize: '1.25rem', fontWeight: 300 },
    h2: { fontSize: '1.2rem', fontWeight: 300 },
    h3: { fontSize: '1.15rem', fontWeight: 300 },
    h4: { fontSize: '1.1rem', fontWeight: 300 },
    h5: { fontSize: '1.05rem', fontWeight: 300 },
    h6: { fontSize: '1rem', fontWeight: 300 },
    subtitle1: { fontWeight: 300 },
    subtitle2: { fontWeight: 300 },
    body1: { fontWeight: 300, fontSize: '0.875rem' },
    body2: { fontWeight: 300, fontSize: '0.8rem' },
    data: { fontWeight: 300, fontSize: '0.75rem', lineHeight: 1.43 },
    // sentence case: "Open in Data", not "OPEN IN DATA"
    button: { fontWeight: 300, textTransform: 'none' as const },
    caption: { fontWeight: 300, fontSize: '0.7rem' },
    overline: { fontWeight: 300 },
} as const;

// brainlife.io site palette (landing-next/public/brand/README.md); use for charts and status colors
export const brandColors = {
    blue: '#005981',
    lightBlue: '#3b9fd0',
    teal: '#2ab0a0',
    red: '#a9262c',
    orange: '#e57536',
    yellow: '#f9c926',
} as const;

// app primary (light mode), also for chart series that need a plain color string
export const appPrimary = '#3d6a92';

// categorical chart series, in order: primary, teal, orange, ochre, gray
export const chartColors = [appPrimary, brandColors.teal, brandColors.orange, '#c9a94f', '#8f99a5'] as const;

const sharedPalette = {
    surfaceMuted: { dark: '#2a3140', light: grey[50] },
    surfaceMutedHover: { dark: '#3d4a5c', light: grey[200] },
    // tonal datatype tags: a tint of the primary color with primary text
    datatypeTag: {
        dark: { bg: 'rgba(150, 196, 245, 0.16)', fg: '#96c4f5' },
        light: { bg: 'rgba(61, 106, 146, 0.12)', fg: appPrimary },
    },
};

// Tonal look for filled chips and warning buttons: a light tint of the color with colored text.
const tonalColors = ['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const;
const tonalStyle =
    (color: (typeof tonalColors)[number]) =>
    ({ theme }: { theme: Theme }) => {
        // cssVariables is on, so every palette color carries mainChannel
        const palette = (theme.vars ?? theme).palette[color] as PaletteColor & { mainChannel: string };
        return {
            backgroundColor: `rgba(${palette.mainChannel} / 0.16)`,
            color: palette.dark,
            '&:hover, &.MuiChip-clickable:hover': { backgroundColor: `rgba(${palette.mainChannel} / 0.26)` },
            '& .MuiChip-icon, & .MuiChip-deleteIcon': { color: 'inherit' },
            ...theme.applyStyles('dark', { color: palette.light }),
        };
    };

const Theme = createTheme({
    cssVariables: {
        colorSchemeSelector: 'data',
    },
    typography: sharedTypography,
    colorSchemes: {
        light: {
            palette: {
                primary: {
                    main: appPrimary,
                    contrastText: '#fff',
                },
                // neutral slate (chartColors' gray): secondary actions and labels, shown tonal
                secondary: {
                    main: '#8f99a5',
                    contrastText: '#fff',
                },
                success: { main: statusColors.success },
                info: { main: statusColors.running },
                error: { main: statusColors.failure },
                warning: {
                    main: '#c9a94f',
                },
                background: {
                    default: grey[100],
                },
                text: {
                    primary: '#2D3748',
                    secondary: '#718096',
                    disabled: '#A0AEC0',
                },
                brand: brandColors,
                nav: grey[50],
                surfaceMuted: sharedPalette.surfaceMuted.light,
                surfaceMutedHover: sharedPalette.surfaceMutedHover.light,
                datatypeTag: sharedPalette.datatypeTag.light,
                action: {
                    hover: sharedPalette.surfaceMutedHover.light,
                },
                ...colors,
            },
        },
        dark: {
            palette: {
                primary: {
                    main: '#96c4f5',
                    contrastText: '#122033',
                },
                secondary: {
                    main: '#a8b3c2',
                    contrastText: '#1e252e',
                },
                success: { main: statusColors.success },
                info: { main: statusColors.running },
                error: { main: statusColors.failure },
                warning: {
                    main: '#d9bf6a',
                },
                background: {
                    default: '#151a21',
                    paper: '#1e252e',
                },
                text: {
                    primary: '#e8edf2',
                    secondary: '#a8b3c2',
                    disabled: '#6e7a8a',
                },
                divider: 'rgba(255, 255, 255, 0.12)',
                brand: brandColors,
                nav: '#2a3140',
                surfaceMuted: sharedPalette.surfaceMuted.dark,
                surfaceMutedHover: sharedPalette.surfaceMutedHover.dark,
                datatypeTag: sharedPalette.datatypeTag.dark,
                action: {
                    hover: sharedPalette.surfaceMutedHover.dark,
                },
                ...colors,
            },
        },
    },
    components: {
        MuiTypography: {
            defaultProps: {
                variantMapping: { data: 'p' },
            },
        },
        MuiCssBaseline: {
            styleOverrides: {
                ':root': { width: '100%' },
                // fontSizeAdjust scales every family (monospace, fallbacks) to DM Sans' x-height (0.5) so text looks
                // the same size.
                body: { margin: 0, fontFamily: 'inherit', fontSizeAdjust: 'ex-height 0.5' },
                'button, input, textarea, select': { fontFamily: 'inherit' },
                // Using both chakra and mui theme templates seems to mess with notistack. This is a temporary
                // workaround until we can remove chakra entirely.
                '.notistack-MuiContent': { fontFamily: 'inherit !important' },
                // ReactFlow has no CSS variables, and its light-only defaults glare in dark mode. Here rather than as
                // props because every graph needs them, and the attribution label has no such props anyway.
                // Two classes so they beat ReactFlow's stylesheet whichever loads last.
                '.react-flow .react-flow__attribution': { backgroundColor: 'var(--mui-palette-background-paper)' },
                '.react-flow .react-flow__attribution a': { color: 'var(--mui-palette-text-secondary)' },
                '.react-flow .react-flow__minimap': { backgroundColor: 'var(--mui-palette-background-paper)' },
                '.react-flow .react-flow__minimap-node': { fill: 'var(--mui-palette-text-disabled)' },
                '.react-flow .react-flow__minimap-mask': {
                    fill: 'var(--mui-palette-surfaceMutedHover)',
                    fillOpacity: 0.6,
                },
                // Thin scrollbar on a transparent track, opted into with className="sleek-scrollbar".
                '.sleek-scrollbar': {
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'var(--mui-palette-divider) transparent',
                    '&::-webkit-scrollbar': { width: '6px', height: '6px', backgroundColor: 'transparent' },
                    '&::-webkit-scrollbar-track, &::-webkit-scrollbar-corner': { backgroundColor: 'transparent' },
                    '&::-webkit-scrollbar-thumb': { borderRadius: '3px' },
                    '&::-webkit-scrollbar-thumb:hover, &::-webkit-scrollbar-thumb:active': { cursor: 'pointer' },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                rounded: {
                    borderRadius: 6,
                },
            },
        },
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },
            styleOverrides: {
                iconSizeSmall: {
                    '& > *:nth-of-type(1)': {
                        fontSize: sharedTypography.body2.fontSize,
                    },
                },
                iconSizeMedium: {
                    '& > *:nth-of-type(1)': {
                        fontSize: sharedTypography.body1.fontSize,
                    },
                },
                iconSizeLarge: {
                    '& > *:nth-of-type(1)': {
                        fontSize: sharedTypography.h5.fontSize,
                    },
                },
            },
            variants: [
                { props: { variant: 'contained', color: 'warning' }, style: tonalStyle('warning') },
                { props: { variant: 'contained', color: 'secondary' }, style: tonalStyle('secondary') },
                {
                    props: { size: 'small' },
                    style: {
                        fontSize: sharedTypography.body2.fontSize,
                        lineHeight: 1.6,
                        minWidth: 48,
                    },
                },
                {
                    props: { size: 'small', variant: 'text' },
                    style: { padding: '2px 4px' },
                },
                {
                    props: { size: 'small', variant: 'outlined' },
                    style: { padding: '1px 7px' },
                },
                {
                    props: { size: 'small', variant: 'contained' },
                    style: { padding: '2px 8px' },
                },
                {
                    props: { size: 'medium' },
                    style: {
                        fontSize: sharedTypography.body1.fontSize,
                        lineHeight: 1.6,
                        minWidth: 56,
                    },
                },
                {
                    props: { size: 'medium', variant: 'text' },
                    style: { padding: '4px 7px' },
                },
                {
                    props: { size: 'medium', variant: 'outlined' },
                    style: { padding: '3px 13px' },
                },
                {
                    props: { size: 'medium', variant: 'contained' },
                    style: { padding: '4px 14px' },
                },
                {
                    props: { size: 'large' },
                    style: {
                        fontSize: sharedTypography.body1.fontSize,
                        lineHeight: 1.6,
                        minWidth: 64,
                    },
                },
                {
                    props: { size: 'large', variant: 'text' },
                    style: { padding: '6px 10px' },
                },
                {
                    props: { size: 'large', variant: 'outlined' },
                    style: { padding: '5px 19px' },
                },
                {
                    props: { size: 'large', variant: 'contained' },
                    style: { padding: '6px 20px' },
                },
            ],
        },
        MuiIconButton: {
            variants: [
                {
                    props: { size: 'small' },
                    style: {
                        padding: 4,
                        fontSize: sharedTypography.body2.fontSize,
                    },
                },
            ],
        },
        MuiInputBase: {
            variants: [
                {
                    props: { size: 'small' },
                    style: { fontSize: sharedTypography.body2.fontSize },
                },
            ],
        },
        MuiOutlinedInput: {
            variants: [
                {
                    props: ({ ownerState }) => ownerState.size === 'small' && !ownerState.multiline,
                    style: {
                        '& .MuiOutlinedInput-input': {
                            paddingTop: 6,
                            paddingBottom: 6,
                        },
                    },
                },
                {
                    props: { size: 'small', multiline: true },
                    style: {
                        paddingTop: 6,
                        paddingBottom: 6,
                    },
                },
            ],
        },
        MuiFilledInput: {
            variants: [
                {
                    props: ({ ownerState }) =>
                        ownerState.size === 'small' && ownerState.multiline !== true && ownerState.hiddenLabel !== true,
                    style: {
                        '& .MuiFilledInput-input': {
                            paddingTop: 18,
                            paddingBottom: 4,
                        },
                    },
                },
                {
                    props: ({ ownerState }) =>
                        ownerState.size === 'small' && ownerState.multiline === true && ownerState.hiddenLabel !== true,
                    style: {
                        paddingTop: 18,
                        paddingBottom: 4,
                    },
                },
            ],
        },
        MuiFormLabel: {
            styleOverrides: {
                root: {
                    fontSize: sharedTypography.body2.fontSize,
                    fontWeight: 600,
                },
            },
        },
        MuiFormHelperText: {
            styleOverrides: {
                root: {
                    lineHeight: 'normal',
                    fontSize: sharedTypography.caption.fontSize,
                },
            },
        },
        MuiInputLabel: {
            variants: [
                {
                    props: { size: 'small' },
                    style: { fontSize: sharedTypography.body2.fontSize },
                },
                {
                    props: ({ ownerState }) =>
                        ownerState.size === 'small' && ownerState.variant === 'outlined' && !ownerState.shrink,
                    style: { transform: 'translate(14px, 7px) scale(1)' },
                },
                {
                    props: ({ ownerState }) =>
                        ownerState.size === 'small' && ownerState.variant === 'filled' && !ownerState.shrink,
                    style: { transform: 'translate(12px, 10px) scale(1)' },
                },
                {
                    props: ({ ownerState }) =>
                        ownerState.size === 'small' && ownerState.variant === 'standard' && !ownerState.shrink,
                    style: { transform: 'translate(0, 15px) scale(1)' },
                },
            ],
        },
        MuiSelect: {
            styleOverrides: {
                icon: ({ ownerState }) => ({
                    ...(ownerState.size === 'small' && { fontSize: sharedTypography.body2.fontSize }),
                }),
            },
        },
        MuiChip: {
            variants: [
                ...tonalColors.map((color) => ({
                    props: { variant: 'filled' as const, color },
                    style: tonalStyle(color),
                })),
                {
                    props: { size: 'small' },
                    style: {
                        height: 20,
                        fontSize: sharedTypography.caption.fontSize,
                        '& .MuiChip-icon': {
                            fontSize: 14,
                            marginLeft: 8,
                        },
                        '& .MuiChip-deleteIcon': {
                            fontSize: 12,
                            marginLeft: 0,
                        },
                        '& .MuiChip-avatar': {
                            width: 14,
                            height: 14,
                            fontSize: sharedTypography.caption.fontSize,
                        },
                        '& .MuiChip-label': {
                            paddingLeft: 8,
                            paddingRight: 8,
                        },
                    },
                },
                {
                    props: { size: 'medium' },
                    style: {
                        '& .MuiChip-icon': {
                            marginLeft: 8,
                        },
                    },
                },
            ],
        },
        MuiAccordion: {
            variants: [
                {
                    props: { variant: 'paper' },
                    style: ({ theme }) => ({
                        backgroundColor: theme.vars.palette.surfaceMuted,
                        borderRadius: theme.shape.borderRadius,
                        '&::before': { display: 'none' },
                        '& .MuiAccordionDetails-root': {
                            backgroundColor: theme.vars.palette.background.paper,
                            border: `${theme.spacing(2)} solid ${theme.vars.palette.surfaceMuted}`,
                            borderTop: 0,
                            borderBottomLeftRadius: theme.shape.borderRadius,
                            borderBottomRightRadius: theme.shape.borderRadius,
                        },
                    }),
                },
            ],
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    '&.MuiPaper-rounded': {
                        borderRadius: 0,
                    },
                },
            },
        },
        MuiAutocomplete: {
            styleOverrides: {
                paper: {
                    '&.MuiPaper-rounded': {
                        borderRadius: 0,
                    },
                },
            },
            variants: [
                {
                    props: { size: 'small' },
                    style: {
                        '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                            paddingTop: 3,
                            paddingBottom: 3,
                            '& .MuiAutocomplete-input': {
                                paddingTop: 3,
                                paddingBottom: 3,
                            },
                        },
                        '& .MuiFilledInput-root.MuiInputBase-sizeSmall': {
                            paddingTop: 16,
                        },
                    },
                },
            ],
        },
    },
});

export default Theme;
