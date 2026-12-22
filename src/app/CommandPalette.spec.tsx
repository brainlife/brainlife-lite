import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CommandPalette from './CommandPalette';

const navigate = vi.fn();
const useQuery = vi.fn();
let sub: string | undefined = 'user-1';

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: sub ? { payload: { sub } } : null }),
}));
vi.mock('react-router-dom', () => ({ useNavigate: () => navigate }));
vi.mock('uuid', () => ({ v4: () => 'new-session-id' }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: unknown) => useQuery(options) }));
vi.mock('@/domains/project/projectQueries', () => ({
    projectQueries: { list: { userProjects: (userSub: string) => ({ queryKey: ['projects', userSub] }) } },
}));
vi.mock('@/domains/assistant/assistantQueries', () => ({
    assistantQueries: { sessions: () => ({ queryKey: ['sessions'] }) },
}));

const projectBuckets = {
    iOwn: [{ _id: 'p1', name: 'HCP pilot' }],
    adminOf: [{ _id: 'p2', name: 'ABCD subset' }],
    memberOf: [],
    guestOf: [],
};
const sessions = [
    { id: 's-old', name: 'Old HCP question', updatedAt: '2026-01-01T00:00:00Z' },
    { id: 's-new', name: 'Newest chat', updatedAt: '2026-03-01T00:00:00Z' },
    { id: 's-mid', name: 'Middle chat', updatedAt: '2026-02-01T00:00:00Z' },
];

type QueryOptions = { queryKey: string[]; enabled: boolean };

beforeEach(() => {
    sub = 'user-1';
    navigate.mockReset();
    useQuery.mockReset();
    useQuery.mockImplementation((options: QueryOptions) => ({
        data: options.queryKey[0] === 'projects' ? projectBuckets : sessions,
    }));
});
afterEach(cleanup);

const pressShortcut = (init: KeyboardEventInit = { ctrlKey: true }) =>
    act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ...init }));
    });
const input = () => screen.getByRole('textbox', { name: 'Search or ask SKAI' });
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });
const press = (key: string) => fireEvent.keyDown(input(), { key });
const options = () => within(screen.getByRole('dialog')).getAllByRole('button');
const highlighted = () => options().findIndex((option) => option.classList.contains('Mui-selected'));
const lastEnabled = (key: string) =>
    useQuery.mock.calls
        .map(([options]) => options as QueryOptions)
        .filter((options) => options.queryKey[0] === key)
        .at(-1)?.enabled;

describe('CommandPalette', () => {
    it('opens and toggles with Ctrl+K and ⌘K', async () => {
        render(<CommandPalette />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        pressShortcut();
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        pressShortcut({ metaKey: true });
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        pressShortcut({ metaKey: true, key: 'K' });
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('closes on Escape and clears the query', async () => {
        render(<CommandPalette />);
        pressShortcut();
        type('hcp');
        expect(input()).toHaveValue('hcp');
        press('Escape');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        pressShortcut();
        expect(input()).toHaveValue('');
    });

    it('renders nothing and fetches nothing when signed out', () => {
        sub = undefined;
        const { container } = render(<CommandPalette />);
        pressShortcut();
        expect(container).toBeEmptyDOMElement();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(lastEnabled('projects')).toBe(false);
        expect(lastEnabled('sessions')).toBe(false);
    });

    it('queries projects and sessions only while open', async () => {
        render(<CommandPalette />);
        expect(lastEnabled('projects')).toBe(false);
        expect(lastEnabled('sessions')).toBe(false);
        pressShortcut();
        expect(lastEnabled('projects')).toBe(true);
        expect(lastEnabled('sessions')).toBe(true);
        expect(useQuery).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['projects', 'user-1'] }));
        press('Escape');
        await waitFor(() => expect(lastEnabled('projects')).toBe(false));
        expect(lastEnabled('sessions')).toBe(false);
    });

    it('lists recent conversations newest first when nothing is typed', () => {
        render(<CommandPalette />);
        pressShortcut();
        expect(options().map((option) => option.textContent)).toEqual([
            'Newest chat',
            'Middle chat',
            'Old HCP question',
        ]);
    });

    it('moves the highlight with the arrow keys and wraps at both ends', () => {
        render(<CommandPalette />);
        pressShortcut();
        type('hcp');
        expect(options()).toHaveLength(3);
        expect(highlighted()).toBe(0);
        press('ArrowUp');
        expect(highlighted()).toBe(2);
        press('ArrowDown');
        expect(highlighted()).toBe(0);
        press('ArrowDown');
        press('ArrowDown');
        expect(highlighted()).toBe(2);
        press('ArrowDown');
        expect(highlighted()).toBe(0);
    });

    it('asks SKAI on Enter with a new session id and the prompt', () => {
        render(<CommandPalette />);
        pressShortcut();
        type('hcp');
        press('Enter');
        expect(navigate).toHaveBeenCalledWith('/skai', { state: { id: 'new-session-id', prompt: 'hcp' } });
    });

    it('opens the highlighted project on Enter', () => {
        render(<CommandPalette />);
        pressShortcut();
        type('hcp');
        press('ArrowDown');
        press('Enter');
        expect(navigate).toHaveBeenCalledWith('/projects/p1');
    });

    it('opens a conversation on click', () => {
        render(<CommandPalette />);
        pressShortcut();
        type('hcp');
        fireEvent.click(screen.getByRole('button', { name: 'Old HCP question' }));
        expect(navigate).toHaveBeenCalledWith('/skai/s-old');
    });

    it('opens a project on click', () => {
        render(<CommandPalette />);
        pressShortcut();
        type('abcd');
        fireEvent.click(screen.getByRole('button', { name: 'ABCD subset' }));
        expect(navigate).toHaveBeenCalledWith('/projects/p2');
    });

    it('gives each kind of item its own icon', () => {
        render(<CommandPalette />);
        pressShortcut();
        type('hcp');
        const icons = options().map((option) => option.querySelector('svg'));
        expect(icons[0]).toHaveClass('lucide-skai');
        expect(icons[1]).toHaveClass('lucide-folder-open');
        expect(icons[2]).toHaveClass('lucide-message-square');
    });
});
