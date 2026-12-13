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
