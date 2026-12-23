import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SelectGithubBranch from './SelectGithubBranch';

const useQuery = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-query', async (importOriginal) => ({ ...(await importOriginal<object>()), useQuery }));

const branchesAndTags = { branches: [{ name: 'main' }], tags: [{ name: 'v1' }] };

function setup(query: object, appRepo = 'brainlife/app') {
    useQuery.mockReturnValue({ data: undefined, isLoading: false, isError: false, ...query });
    render(<SelectGithubBranch appRepo={appRepo} selectedGithubBranch="main" onSelectGithubBranch={vi.fn()} />);
}

describe('SelectGithubBranch', () => {
    beforeEach(() => useQuery.mockReset());

    it('asks for a repository first, even while a query is loading', () => {
        setup({ isLoading: true }, ' ');
        expect(screen.getByText('Enter a GitHub repository first')).toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('shows a spinner while loading', () => {
        setup({ isLoading: true, isError: true });
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText(/There was an error/)).not.toBeInTheDocument();
    });

    it('shows an error before the missing-repository message', () => {
        setup({ isError: true, data: null });
        expect(screen.getByText('There was an error getting branches and tags for this app')).toBeInTheDocument();
        expect(screen.queryByText(/No repository was found/)).not.toBeInTheDocument();
    });

    it('says when no repository was found', () => {
        setup({ data: null });
        expect(screen.getByText('No repository was found for this app')).toBeInTheDocument();
    });

    it('shows the branch select when branches are loaded', () => {
        setup({ data: branchesAndTags });
        expect(screen.getByRole('combobox')).toHaveTextContent('main');
    });
});
