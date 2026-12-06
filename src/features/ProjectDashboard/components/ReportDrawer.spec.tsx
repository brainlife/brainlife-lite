import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReportDrawer from './ReportDrawer';

const props = { open: true, title: 's1 · App', loading: false, error: null, onClose: vi.fn() };

describe('ReportDrawer', () => {
    it('sandboxes the iframe and opens the new-tab link safely', () => {
        render(<ReportDrawer {...props} frameUrl="https://x/report?t=1" linkUrl="https://x/report?t=2" />);
        const frame = screen.getByTitle('s1 · App');
        expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
        expect(frame.getAttribute('referrerpolicy')).toBe('no-referrer');
        expect(frame.getAttribute('src')).toBe('https://x/report?t=1');
        const link = screen.getByRole('link', { name: /open in new tab/i });
        expect(link.getAttribute('href')).toBe('https://x/report?t=2');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toMatch(/noopener/);
        expect(link.getAttribute('rel')).toMatch(/noreferrer/);
    });

    it('has no iframe and a disabled link before the ticket arrives; shows ticket errors', () => {
        render(<ReportDrawer {...props} frameUrl={null} linkUrl={null} error="Could not open" />);
        expect(screen.queryByTitle('s1 · App')).toBeNull();
        expect(screen.getByText('Could not open')).toBeTruthy();
        expect(
            screen
                .getByText(/open in new tab/i)
                .closest('a')
                ?.getAttribute('aria-disabled')
        ).toBe('true');
    });
});
