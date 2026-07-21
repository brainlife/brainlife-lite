import { colors } from '@mui/material';
import { grey } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import '@fontsource/work-sans';
import '@fontsource/roboto';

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
        fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        monospace: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        h1: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        h2: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        h3: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        h4: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        h5: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        h6: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        body1: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        body2: {
            fontFamily: '"Work Sans", "Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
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
            default: '#fff',
        },
        text: {
            primary: '#2D3748',
            secondary: '#718096',
        },
        ...colors,
        section: {
            projects: PRIMARY_MAIN,
            apps: '#4675ad',
            resources: '#5c8a6c',
            datatypes: '#5c4f6e',
        },
    },
    components: {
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
