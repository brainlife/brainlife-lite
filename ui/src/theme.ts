import { extendTheme, ThemeConfig, theme as baseTheme } from '@chakra-ui/react';
import { mode } from '@chakra-ui/theme-tools';
import '@fontsource/work-sans';
import '@fontsource/roboto';

// baseTheme.colors.yellow.700

const config: ThemeConfig = {
    initialColorMode: 'system',
};

const theme = extendTheme({
    config,
    colors: {
        light: 'white',
        dark: '#212C30',
    },
    styles: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        global: (props: any) => ({
            body: {
                bg: mode('light', 'dark')(props),
            },
        }),
    },
    semanticTokens: {
        fonts: {
            heading: `'Work Sans', sans-serif`,
            body: `'Roboto', sans-serif`,
        },
        colors: {
            error: {
                default: 'red.500',
                // TODO _dark: ""
                // TODO _light: ""
            },
            warning: {
                default: 'yellow.500',
                // TODO _dark: ""
                // TODO _light: ""
            },
            success: {
                default: 'green.500',
                // TODO _dark: ""
                // TODO _light: ""
            },
            primary: {
                default: '#205A4E',
                _dark: '#F5F5F5',
                _light: '#205A4E',
            },
            secondary: {
                default: '#B82800',
                _dark: '#F5F5F5',
                _light: '#B82800',
            },
            muted: {
                default: 'gray',
                _dark: 'darkgray',
                _light: 'gray',
            },
            hover: {
                default: '#DDDDDD',
                _dark: '#38454a',
                _light: '#DDDDDD',
            },
            disabled: {
                // default: ""
                // TODO _dark: ""
                // TODO _light: ""
            },
            info: {
                // default: ""
                // TODO _dark: ""
                // TODO _light: ""
            },
        },
    },
});

export default theme;
