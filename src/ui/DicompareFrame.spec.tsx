import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import DicompareFrame from './DicompareFrame';

function setup(props: Partial<React.ComponentProps<typeof DicompareFrame>> = {}) {
    render(<DicompareFrame protocolId="p1" {...props} />);
    const iframe = screen.getByTitle('dicompare') as HTMLIFrameElement;
    const post = (data: unknown, over: { origin?: string; source?: unknown } = {}) =>
        act(() => {
            window.dispatchEvent(
                new MessageEvent('message', {
                    data,
                    origin: over.origin ?? window.location.origin,
                    source: (over.source ?? iframe.contentWindow) as Window,
                })
            );
        });
    return { iframe, post };
}

beforeEach(() => {
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    vi.stubEnv('VITE_DICOMPARE_URL', '/dicompare/');
});

it('loads the embedded workspace with the link parameters, embed=1 and the theme', () => {
    const { iframe } = setup({ projectId: 'j1', label: 'Base', version: 2 });
    const src = iframe.getAttribute('src') ?? '';
    expect(src).toContain('/dicompare/workspace?brainlife=');
    expect(src).toContain('&protocol=p1&project=j1&label=Base&version=2');
    expect(src).toMatch(/&embed=1&theme=(light|dark)$/);
});

it('shows a skeleton until ready, then removes it', () => {
    const { post } = setup();
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeNull();
    post({ type: 'dicompare:ready' });
    expect(document.querySelector('.MuiSkeleton-root')).toBeNull();
});

it('shows the skeleton again when a different protocol opens', () => {
    const { rerender } = render(<DicompareFrame protocolId="p1" />);
    const iframe = screen.getByTitle('dicompare') as HTMLIFrameElement;
    act(() => {
        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'dicompare:ready' },
                origin: window.location.origin,
                source: iframe.contentWindow as Window,
            })
        );
    });
    expect(document.querySelector('.MuiSkeleton-root')).toBeNull();
    rerender(<DicompareFrame protocolId="p2" />);
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeNull();
});

it('shows the failure message', () => {
    const { post } = setup();
    post({ type: 'dicompare:open-failed', message: 'This protocol could not be opened' });
    expect(screen.getByRole('alert')).toHaveTextContent('This protocol could not be opened');
});

it('calls onSaved and onReportSaved', () => {
    const onSaved = vi.fn();
    const onReportSaved = vi.fn();
    const { post } = setup({ onSaved, onReportSaved });
    post({ type: 'dicompare:saved', protocol: 'p1', version: 3 });
    post({ type: 'dicompare:report-saved', report: 'r1', status: 'flagged' });
    expect(onSaved).toHaveBeenCalledWith(3);
    expect(onReportSaved).toHaveBeenCalledWith('r1', 'flagged');
});

it('ignores other origins, other sources and unknown types', () => {
    const onSaved = vi.fn();
    const { post } = setup({ onSaved });
    post({ type: 'dicompare:saved', protocol: 'p1', version: 3 }, { origin: 'https://evil.test' });
    post({ type: 'dicompare:saved', protocol: 'p1', version: 3 }, { source: window });
    post({ type: 'dicompare:unknown' });
    post({ type: 'dicompare:ready' }, { origin: 'https://evil.test' });
    expect(onSaved).not.toHaveBeenCalled();
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeNull();
});

it('stops listening when unmounted', () => {
    const onSaved = vi.fn();
    const { unmount } = render(<DicompareFrame protocolId="p1" onSaved={onSaved} />);
    const source = (screen.getByTitle('dicompare') as HTMLIFrameElement).contentWindow as Window;
    const message = () =>
        new MessageEvent('message', {
            data: { type: 'dicompare:saved', protocol: 'p1', version: 1 },
            origin: window.location.origin,
            source,
        });
    fireEvent(window, message());
    expect(onSaved).toHaveBeenCalledTimes(1);
    unmount();
    fireEvent(window, message());
    expect(onSaved).toHaveBeenCalledTimes(1);
});

it('goes back to loading when the protocol changes', () => {
    const { rerender } = render(<DicompareFrame protocolId="p1" />);
    const frame = screen.getByTitle('dicompare') as HTMLIFrameElement;
    act(() => {
        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'dicompare:ready' },
                origin: window.location.origin,
                source: frame.contentWindow as Window,
            })
        );
    });
    expect(document.querySelector('.MuiSkeleton-root')).toBeNull();
    rerender(<DicompareFrame protocolId="p2" />);
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeNull();
});

it('does not reload when only the version prop changes for the same protocol', () => {
    const { rerender } = render(<DicompareFrame protocolId="p1" projectId="j" label="L" version={2} />);
    const src = screen.getByTitle('dicompare').getAttribute('src');
    rerender(<DicompareFrame protocolId="p1" projectId="j" label="L" version={3} />);
    expect(screen.getByTitle('dicompare').getAttribute('src')).toBe(src);
});
