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
        primary: {
            // 100: '#B5E3DD',
            // 200: '#97D8CF',
            // 300: '#79CDC1',
            // 400: '#5BC2B3',
            // 500: '#42B3A2',
            // 600: '#379587',
            // 700: '#2C776C',
            // 800: '#205A4E',
            // 900: '#153C35',
            50: '#EDF4FD',
            100: '#C8DAF9',
            200: '#A3C1F5',
            300: '#91B5F3',
            400: '#6C9CEF',
            500: '#4783EB',
            600: '#236AE7',
            700: '#1658CA',
            800: '#1450B8',
            900: '#104093',
        },
        secondary: {
            100: '#FFAF99',
            200: '#FF8F70',
            300: '#FF6F47',
            400: '#FF4F1F',
            500: '#F53500',
            600: '#B82800',
            700: '#A32300',
            800: '#7A1B00',
            900: '#521200',
        },
        light: 'white',
        dark: '#212C30',
        whitesmoke: '#F5F5F5',
    },
    components: {
        /**
         * need to override tab styling as in dark mode, the tab shows a gray line instead of being the same
         * as the background color
         */
        Tabs: {
            variants: {
                enclosed: {
                    tab: {
                        _selected: {
                            borderBottomColor: 'currBgColor',
                        },
                    },
                },
            },
        },
        Accordion: {
            _hover: {
                background: 'orange',
            },
            accordionitem: {
                _hover: {
                    background: 'orange',
                },
                accordionbutton: {
                    _hover: {
                        background: 'orange',
                    },
                },
            },
            AccordionItem: {
                AccordionButton: {
                    _hover: {
                        background: 'orange',
                    },
                },
                _hover: {
                    background: 'orange',
                },
            },
        },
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
                default: 'red.300',
                // TODO _dark: ""
                // TODO _light: ""
            },
            errorContrast: {
                default: 'whitesmoke',
                _dark: 'whitesmoke',
                _light: 'whitesmoke',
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
                default: 'primary.800',
                _dark: 'primary.100',
                _light: 'primary.800',
            },
            primaryContrast: {
                default: 'whitesmoke',
                _dark: 'primary.800',
                _light: 'whitesmoke',
            },
            secondary: {
                default: 'secondary.600',
                _dark: 'secondary.100',
                _light: 'secondary.600',
            },
            secondaryContrast: {
                default: 'whitesmoke',
                _dark: 'secondary.600',
                _light: 'whitesmoke',
            },
            muted: {
                default: 'gray',
                _dark: 'darkgray',
                _light: 'gray',
            },
            hover: {
                default: '#eeeeee',
                _dark: '#38454a',
                _light: '#eeeeee',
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
            currBgColor: {
                default: 'light',
                _dark: 'dark',
                _light: 'light',
            },
        },
    },
});

export default theme;
