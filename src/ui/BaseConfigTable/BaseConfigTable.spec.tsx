import theme from '@/app/theme';
import { ThemeProvider } from '@mui/material/styles';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BaseConfigTable from './BaseConfigTable';

afterEach(cleanup);

// The app theme spreads MUI's color sets (blue, green, orange) into the palette, so a color name in sx would resolve
// to a palette object instead of a CSS color. Rendering under that theme checks the color the user actually sees.
describe('BaseConfigTable', () => {
    it.each([
        ['flag', true, 'rgb(0, 0, 255)'],
        ['count', 3, 'rgb(0, 128, 0)'],
        ['label', 'text', 'rgb(255, 165, 0)'],
        ['blank', '', 'rgb(128, 128, 128)'],
    ])('colors the %s value by its type', (key, value, color) => {
        render(
            <ThemeProvider theme={theme}>
                <BaseConfigTable configs={[{ key, value, default: value }]} />
            </ThemeProvider>
        );

        expect(screen.getByText(value === '' ? 'empty' : String(value))).toHaveStyle({ color });
    });

    it('colors the default value by its own type', () => {
        render(
            <ThemeProvider theme={theme}>
                <BaseConfigTable configs={[{ key: 'count', value: 3, default: null }]} />
            </ThemeProvider>
        );

        expect(screen.getByText('null')).toHaveStyle({ color: 'rgb(128, 128, 128)' });
    });
});
