import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Markdown from './Markdown';

describe('Markdown', () => {
    it('hides an image that fails to load', () => {
        render(<Markdown markdown="![moved](https://example.com/gone.png)" />);
        const image = screen.getByAltText('moved');
        expect(image).not.toHaveProperty('hidden', true);
        fireEvent.error(image);
        expect(image).toHaveProperty('hidden', true);
    });

    it('wraps a table in a scroll box and keeps the hast node off the DOM', () => {
        const { container } = render(<Markdown markdown={'| a | b |\n| - | - |\n| 1 | 2 |'} />);
        const table = screen.getByRole('table');
        expect(table.parentElement).toHaveClass('sleek-scrollbar');
        expect(container.querySelector('[node]')).toBeNull();
    });

    it('styles code inside a fenced block as a block and inline code as a chip', () => {
        render(<Markdown markdown={'`inline`\n\n```\nblock\n```'} />);
        expect(screen.getByText('block')).toHaveStyle({ display: 'block', whiteSpace: 'pre' });
        expect(screen.getByText('inline')).not.toHaveStyle({ display: 'block' });
    });
});
