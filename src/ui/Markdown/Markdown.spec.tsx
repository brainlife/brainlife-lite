import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Markdown from './Markdown';

const everyElement = [
    '# H1',
    '## H2',
    '### H3',
    '#### H4',
    '##### H5',
    '###### H6',
    'A paragraph with [a link](https://example.com).',
    '- bullet',
    '1. numbered',
    '> quoted',
    '| head |\n| - |\n| cell |',
    '---',
    '```\nfenced\n```',
].join('\n\n');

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
        expect(table.parentElement).toHaveStyle({ scrollbarWidth: 'thin', overflowX: 'auto' });
        expect(container.querySelector('[node]')).toBeNull();
    });

    it('styles code inside a fenced block as a block and inline code as a chip', () => {
        render(<Markdown markdown={'`inline`\n\n```\nblock\n```'} />);
        expect(screen.getByText('block')).toHaveStyle({ display: 'block', whiteSpace: 'pre' });
        expect(screen.getByText('inline')).not.toHaveStyle({ display: 'block' });
    });

    it('gives a fenced block a thin scroll bar', () => {
        render(<Markdown markdown={'```\nblock\n```'} />);
        expect(screen.getByText('block').closest('pre')).toHaveStyle({ scrollbarWidth: 'thin', overflow: 'auto' });
    });

    it.each([
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'a',
        'ul',
        'ol',
        'li',
        'blockquote',
        'table',
        'th',
        'td',
        'pre',
        'code',
    ])('renders a Markdown %s as that element', (tag) => {
        const { container } = render(<Markdown markdown={everyElement} />);
        expect(container.querySelector(tag)).not.toBeNull();
    });
});
