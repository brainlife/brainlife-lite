import { colors } from '@mui/material';
import { grey } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import { appFontFamily } from './appFont';

declare module '@mui/material/styles' {
    interface TypographyVariants {
        monospace: string;
    }

    interface TypographyVariantsOptions {
        monospace?: string;
    }

    interface Palette {
        nav: string;
        surfaceMuted: string;
        section: {
            projects: string;
            apps: string;
            resources: string;
            datatypes: string;
        };
    }

    interface PaletteOptions {
        nav?: string;
        surfaceMuted?: string;
        section?: {
            projects?: string;
            apps?: string;
            resources?: string;
            datatypes?: string;
        };
    }
}

const PRIMARY_MAIN = '#2d3748';

const sharedTypography = {
    fontFamily: appFontFamily,
    monospace: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    subtitle1: { fontWeight: 300 },
    subtitle2: { fontWeight: 300 },
    body1: { fontWeight: 300 },
    body2: { fontWeight: 300 },
    button: { fontWeight: 300 },
    caption: { fontWeight: 300 },
    overline: { fontWeight: 300 },
} as const;

const Theme = createTheme({
    cssVariables: {
        colorSchemeSelector: 'data',
    },
    typography: sharedTypography,
    colorSchemes: {
        light: {
            palette: {
                primary: {
                    main: PRIMARY_MAIN,
                    contrastText: '#fff',
                },
                secondary: {
                    main: '#dfeaed',
                },
                warning: {
                    main: '#caa913',
                },
                background: {
                    default: grey[100],
                },
                text: {
                    primary: '#2D3748',
                    secondary: '#718096',
                },
                nav: PRIMARY_MAIN,
                surfaceMuted: grey[50],
                ...colors,
                section: {
                    projects: '#3a6f7c',
                    apps: '#486c98',
                    resources: '#5c8a6c',
                    datatypes: '#5c4f6e',
                },
            },
        },
        dark: {
            palette: {
                primary: {
                    main: '#d6dee8',
                    contrastText: '#1a202c',
                },
                secondary: {
                    main: '#3a4a52',
                },
                warning: {
                    main: '#e2c14a',
                },
                background: {
                    default: '#151a21',
                    paper: '#1e252e',
                },
                text: {
                    primary: '#e8edf2',
                    secondary: '#a8b3c2',
                },
                divider: 'rgba(255, 255, 255, 0.12)',
                nav: '#12161c',
                surfaceMuted: '#2a3140',
                ...colors,
                section: {
                    projects: '#7eb4c0',
                    apps: '#8aafd4',
                    resources: '#8fbfa0',
                    datatypes: '#b5a4c8',
                },
            },
        },
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                rounded: {
                    borderRadius: 18,
                },
            },
        },
    },
});

export default Theme;
