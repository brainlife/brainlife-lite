import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AddProjectDataButton from './AddProjectDataButton';

vi.mock('react-router-dom', () => ({ Link: () => null }));
vi.mock('./EzbidsImportDialog', () => ({
    default: ({ open }: { open: boolean }) => (open ? <div>ezBIDS import dialog</div> : null),
}));
afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
});

function ezbidsItem() {
    fireEvent.click(screen.getByRole('button', { name: /project data/i }));
    return screen.getByRole('menuitem', { name: /upload data from ezbids/i });
}

it('keeps "Upload Data from ezBIDS" unavailable when no ezBIDS is configured', () => {
    vi.stubEnv('VITE_EZBIDS_API_URL', '');
    render(<AddProjectDataButton />);
    expect(ezbidsItem()).toHaveAttribute('aria-disabled', 'true');
});

it('opens the ezBIDS import when this install has ezBIDS', () => {
    vi.stubEnv('VITE_EZBIDS_API_URL', '/api/ezbids/');
    render(<AddProjectDataButton />);
    const item = ezbidsItem();
    expect(item).not.toHaveAttribute('aria-disabled');
    fireEvent.click(item);
    expect(screen.getByText('ezBIDS import dialog')).toBeInTheDocument();
});
