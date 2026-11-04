import AppRoutesStyles from '@/AppRoutes.styles';
import { Box } from '@mui/material';
import { render } from '@testing-library/react';

describe('AppRoutesStyles.margin', () => {
    it('compiles to @container queries, not viewport media queries', () => {
        render(<Box margin={AppRoutesStyles.margin}>x</Box>);
        const css = Array.from(document.querySelectorAll('style'))
            .map((s) => s.textContent)
            .join('\n');
        expect(css).toMatch(/@container/);
        expect(css).toMatch(/margin:\s*0 2rem/);
        expect(css).toMatch(/margin:\s*0 4rem/);
        // margins must no longer be viewport-scoped
        expect(css).not.toMatch(/@media[^{]*\{[^}]*margin:/);
    });
});
