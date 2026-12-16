import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { DicompareEmbed } from './DicompareEmbed';
import * as helpers from './DicompareEmbed.helpers';

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

it('shows a message when the module has no renderer', async () => {
    vi.spyOn(helpers, 'loadDicompareRenderer').mockRejectedValue(new helpers.DicompareKitError('missing'));
    render(<DicompareEmbed view={{ kind: 'schema', schema: {}, name: 'n', version: 1 }} />);
    expect(await screen.findByText(/The dicompare viewer could not be loaded/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open dicompare' })).toBeInTheDocument();
});

it('shows a message when the import fails', async () => {
    vi.spyOn(helpers, 'loadDicompareRenderer').mockRejectedValue(new Error('network'));
    render(<DicompareEmbed view={{ kind: 'report', schema: {}, complianceResults: [] }} />);
    expect(await screen.findByText(/The dicompare viewer could not be loaded/)).toBeInTheDocument();
});

it('calls render with report stubs for a report view', async () => {
    const renderer = { render: vi.fn() };
    vi.spyOn(helpers, 'loadDicompareRenderer').mockResolvedValue(renderer);
    const complianceResults = [{ a: 1 }, { b: 2 }];
    render(<DicompareEmbed view={{ kind: 'report', schema: { s: 1 }, complianceResults }} />);
    await waitFor(() => expect(renderer.render).toHaveBeenCalled());
    expect(renderer.render.mock.calls[0][1]).toEqual({
        acquisitions: [{}, {}],
        complianceResults,
        schema: { s: 1 },
    });
});

it('shows the plain message when render throws', async () => {
    const renderer = {
        render: vi.fn(() => {
            throw new Error('boom');
        }),
    };
    vi.spyOn(helpers, 'loadDicompareRenderer').mockResolvedValue(renderer);
    render(<DicompareEmbed view={{ kind: 'schema', schema: {}, name: 'n', version: 1 }} />);
    expect(await screen.findByText(/The dicompare viewer could not be loaded/)).toBeInTheDocument();
});

it('re-renders on a view change and clears the previous content', async () => {
    const renderer = {
        render: vi.fn((el: HTMLElement, data: object) => {
            const p = document.createElement('p');
            p.textContent = (data as { name: string }).name;
            el.appendChild(p);
        }),
    };
    vi.spyOn(helpers, 'loadDicompareRenderer').mockResolvedValue(renderer);
    const first = { kind: 'schema' as const, schema: {}, name: 'first', version: 1 };
    const second = { kind: 'schema' as const, schema: {}, name: 'second', version: 2 };
    const { rerender } = render(<DicompareEmbed view={first} />);
    expect(await screen.findByText('first')).toBeInTheDocument();
    rerender(<DicompareEmbed view={second} />);
    expect(await screen.findByText('second')).toBeInTheDocument();
    expect(screen.queryByText('first')).toBeNull();
});

it('does not render when unmounted before the import resolves', async () => {
    let resolve: (r: { render: () => void }) => void = () => {};
    const renderer = { render: vi.fn() };
    vi.spyOn(helpers, 'loadDicompareRenderer').mockReturnValue(
        new Promise((res) => {
            resolve = res as typeof resolve;
        })
    );
    const { unmount } = render(<DicompareEmbed view={{ kind: 'schema', schema: {}, name: 'n', version: 1 }} />);
    unmount();
    resolve(renderer);
    await Promise.resolve();
    await Promise.resolve();
    expect(renderer.render).not.toHaveBeenCalled();
});

it('maps a stored error: true to readable text before rendering', async () => {
    const renderer = { render: vi.fn() };
    vi.spyOn(helpers, 'loadDicompareRenderer').mockResolvedValue(renderer);
    render(<DicompareEmbed view={{ kind: 'report', schema: {}, complianceResults: [{ error: true, results: [] }] }} />);
    await waitFor(() => expect(renderer.render).toHaveBeenCalled());
    expect(renderer.render.mock.calls[0][1].complianceResults[0].error).toBe('missing from the session or not checked');
});
