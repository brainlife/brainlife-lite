import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import CopyButtonCitation from './CopyButtonCitation';

const fetchQuery = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQueryClient: () => ({ fetchQuery }),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));

beforeEach(() => {
    vi.stubGlobal('isSecureContext', true);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
});
afterEach(() => vi.unstubAllGlobals());

it('shows the copy icon, then a spinner while fetching, then a check once copied', async () => {
    let resolveCitation: (bibtex: string) => void = () => {};
    fetchQuery.mockReturnValue(new Promise<string>((resolve) => (resolveCitation = resolve)));
    render(<CopyButtonCitation doi="10.1/x" />);
    const button = screen.getByRole('button', { name: 'Copy bibtext citation' });
    expect(button.querySelector('.lucide-copy')).toBeInTheDocument();

    fireEvent.click(button);
    expect(await screen.findByRole('progressbar')).toBeInTheDocument();

    resolveCitation('@article{x}');
    await vi.waitFor(() => expect(button.querySelector('.lucide-check')).toBeInTheDocument());
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});
