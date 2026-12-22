import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import AppOverview from './AppOverview';

const queries = vi.hoisted(() => ({ app: {} as object, readme: {} as object }));
vi.mock('react-router-dom', () => ({ useParams: () => ({ appId: 'a' }) }));
vi.mock('@/domains/app/appQueries', () => ({ appQueries: { detail: () => 'app', readme: () => 'readme' } }));
vi.mock('@tanstack/react-query', () => ({
    useQuery: (query: 'app' | 'readme') => queries[query],
}));
vi.mock('@/ui/Markdown/Markdown', () => ({ default: ({ markdown }: { markdown: string }) => <p>{markdown}</p> }));
vi.mock('@/composites/AppIODiagram', () => ({ default: () => null }));
vi.mock('./AppExamples', () => ({ default: () => null }));
vi.mock('./AppPageHeader', () => ({ default: () => null }));
vi.mock('./AppSidebar', () => ({ default: () => null }));

const EMPTY = /^No readme available\./;

it.each([
    {
        state: 'neither while loading',
        readme: { data: 'Hello', isLoading: true },
        readmeShown: false,
        emptyShown: false,
    },
    { state: 'the readme', readme: { data: 'Hello', isLoading: false }, readmeShown: true, emptyShown: false },
    { state: 'the empty text', readme: { data: '', isLoading: false }, readmeShown: false, emptyShown: true },
])('shows $state', ({ readme, readmeShown, emptyShown }) => {
    queries.app = { data: { _id: 'a' } };
    queries.readme = readme;
    render(<AppOverview />);
    expect(!!screen.queryByText('Hello')).toBe(readmeShown);
    expect(!!screen.queryByText(EMPTY)).toBe(emptyShown);
});

it('links to GitHub when an app with a repository has no readme', () => {
    queries.app = { data: { _id: 'a', github: 'org/app' } };
    queries.readme = { data: null, isLoading: false };
    render(<AppOverview />);
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute(
        'href',
        'https://github.com/org/app#readme'
    );
});
