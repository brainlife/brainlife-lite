import { extendTheme, ThemeConfig, theme as baseTheme } from '@chakra-ui/react';
import { mode } from '@chakra-ui/theme-tools';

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
                default: 'red.900',
                _dark: 'red.100',
                _light: 'red.900',
            },
            secondary: {
                // default: ""
                // TODO _dark: ""
                // TODO _light: ""
            },
            muted: {
                // default: ""
                // TODO _dark: ""
                // TODO _light: ""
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
