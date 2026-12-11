import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AgentMarkdown from './AgentMarkdown';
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

    it('renders a fenced block as pre > code and inline code outside a pre', () => {
        render(<Markdown markdown={'`inline`\n\n```\nblock\n```'} />);
        expect(screen.getByText('block').parentElement?.tagName).toBe('PRE');
        expect(screen.getByText('inline').parentElement?.tagName).toBe('P');
    });
});

describe('AgentMarkdown', () => {
    it('opens a panel link as a code chip instead of a link', () => {
        const onLinkClick = vi.fn((_href: string, event: React.MouseEvent) => event.preventDefault());
        render(<AgentMarkdown markdown="[Results](panel://results)" onLinkClick={onLinkClick} />);
        expect(screen.queryByRole('link')).toBeNull();
        fireEvent.click(screen.getByText('Results'));
        expect(onLinkClick).toHaveBeenCalledWith('panel://results', expect.anything());
    });

    it('sends an ordinary link click to onLinkClick with its href', () => {
        const onLinkClick = vi.fn((_href: string, event: React.MouseEvent) => event.preventDefault());
        render(<AgentMarkdown markdown="[Docs](https://example.com/docs)" onLinkClick={onLinkClick} />);
        const link = screen.getByRole('link', { name: 'Docs' });
        expect(link).toHaveAttribute('href', 'https://example.com/docs');
        fireEvent.click(link);
        expect(onLinkClick).toHaveBeenCalledWith('https://example.com/docs', expect.anything());
    });

    it('renders nested lists inside their parent item', () => {
        render(<AgentMarkdown markdown={'- outer\n  - inner'} />);
        const inner = screen.getByText('inner').closest('ul');
        expect(inner?.parentElement?.tagName).toBe('LI');
    });
});
