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
        section: {
            projects: string;
            apps: string;
            resources: string;
            datatypes: string;
        };
    }

    interface PaletteOptions {
        section?: {
            projects?: string;
            apps?: string;
            resources?: string;
            datatypes?: string;
        };
    }
}

const PRIMARY_MAIN = '#2d3748';

const Theme = createTheme({
    cssVariables: true,
    typography: {
        fontFamily: appFontFamily,
        monospace: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        subtitle1: { fontWeight: 300 },
        subtitle2: { fontWeight: 300 },
        body1: { fontWeight: 300 },
        body2: { fontWeight: 300 },
        button: { fontWeight: 300 },
        caption: { fontWeight: 300 },
        overline: { fontWeight: 300 },
    },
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
            default: grey[200],
        },
        text: {
            primary: '#2D3748',
            secondary: '#718096',
        },
        ...colors,
        section: {
            projects: '#3a6f7c',
            apps: '#486c98',
            resources: '#5c8a6c',
            datatypes: '#5c4f6e',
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
        MuiSkeleton: {
            styleOverrides: {
                root: {
                    backgroundColor: grey[500],
                },
            },
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    '&.Mui-disabled': {
                        backgroundColor: grey[200],
                    },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    '&:disabled': {
                        color: grey[400],
                        borderColor: grey[400],
                        backgroundColor: grey[100],
                    },
                },
                // More distinct styling for primary buttons when disabled
                containedPrimary: {
                    '&:disabled': {
                        color: grey[400],
                        backgroundColor: grey[200],
                        border: '1px solid',
                        borderColor: grey[200],
                    },
                },
                outlinedPrimary: {
                    '&:disabled': {
                        color: grey[300],
                        borderColor: grey[400],
                        backgroundColor: 'transparent',
                    },
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#2D3748',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundColor: '#2D3748',
                    color: '#FFFFFF',
                },
            },
        },
        MuiCheckbox: {
            styleOverrides: {
                root: {
                    '&.Mui-disabled': {
                        color: grey[300],
                    },
                },
            },
        },
    },
});

export default Theme;
