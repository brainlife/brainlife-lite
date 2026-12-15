import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AgentMarkdown from './AgentMarkdown';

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
});
