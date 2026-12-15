import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AgentMarkdown from './AgentMarkdown';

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

    it('tightens the spacing of a list nested inside another list', () => {
        render(<AgentMarkdown markdown={'- outer\n  - inner'} />);
        const outer = screen.getByText('outer').closest('ul');
        const inner = screen.getByText('inner').closest('ul');
        expect(outer).toHaveStyle({ paddingLeft: '1.25rem' });
        expect(inner).toHaveStyle({ paddingLeft: '1rem' });
    });

    it.each([
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'ul',
        'ol',
        'li',
        'blockquote',
        'table',
        'thead',
        'th',
        'td',
        'hr',
        'pre',
        'code',
    ])('renders a Markdown %s as that element', (tag) => {
        const { container } = render(<AgentMarkdown markdown={everyElement} />);
        expect(container.querySelector(tag)).not.toBeNull();
    });
});
