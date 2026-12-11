import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/themeMui';
import ResourceProjectsEditor from './ResourceProjectsEditor';

const { USER_SUB, userProjects, queryState, ownedProject, adminProject, memberProject, guestProject } = vi.hoisted(
    () => {
        const USER_SUB = 42;
        const project = (overrides: { _id: string; name: string; group_id: number }) => ({
            _id: overrides._id,
            name: overrides.name,
            group_id: overrides.group_id,
            user_id: String(USER_SUB),
            desc: '',
            access: 'private' as const,
            admins: [] as string[],
            members: [] as string[],
            guests: [] as string[],
            create_date: '2024-01-01T00:00:00.000Z',
            stats: { datasets: {}, apps: [] },
        });

        const ownedProject = project({ _id: 'owned-1', name: 'Owned Project', group_id: 10 });
        const adminProject = project({ _id: 'admin-1', name: 'Admin Project', group_id: 20 });
        const memberProject = project({ _id: 'member-1', name: 'Member Project', group_id: 30 });
        const guestProject = project({ _id: 'guest-1', name: 'Guest Project', group_id: 40 });

        return {
            USER_SUB,
            userProjects: vi.fn((userSub?: string) => ({
                queryKey: ['projects', 'lists', 'myprojects', userSub ?? ''],
            })),
            queryState: {
                data: {
                    iOwn: [ownedProject],
                    adminOf: [adminProject],
                    memberOf: [memberProject],
                    guestOf: [guestProject],
                },
                isLoading: false,
            },
            ownedProject,
            adminProject,
            memberProject,
            guestProject,
        };
    }
);

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { sub: USER_SUB } } }),
}));

vi.mock('@/domains/project/projectQueries', () => ({
    projectQueries: {
        list: {
            userProjects: (userSub: string | undefined) => userProjects(userSub),
        },
    },
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => queryState,
}));

function renderEditor(groupIds: number[] = [], onChange = vi.fn()) {
    return render(
        <ThemeProvider theme={theme}>
            <ResourceProjectsEditor groupIds={groupIds} onChange={onChange} />
        </ThemeProvider>
    );
}

function openProjectOptions() {
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
}

describe('ResourceProjectsEditor', () => {
    beforeEach(() => {
        userProjects.mockClear();
    });

    it('lists owned and admin projects for the current user, not member or guest projects', () => {
        renderEditor();

        expect(userProjects).toHaveBeenCalledWith(String(USER_SUB));

        openProjectOptions();

        expect(screen.getByRole('option', { name: ownedProject.name })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: adminProject.name })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: memberProject.name })).not.toBeInTheDocument();
        expect(screen.queryByRole('option', { name: guestProject.name })).not.toBeInTheDocument();
    });

    it('selects only owned and admin projects that match the given group ids', () => {
        renderEditor([ownedProject.group_id, memberProject.group_id, guestProject.group_id]);

        expect(screen.getByRole('button', { name: ownedProject.name })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: adminProject.name })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: memberProject.name })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: guestProject.name })).not.toBeInTheDocument();
    });

    it('should call the onChange callback with the selected group ids', () => {
        const onChange = vi.fn();
        renderEditor([ownedProject.group_id], onChange);

        openProjectOptions();
        fireEvent.click(screen.getByRole('option', { name: adminProject.name }));

        expect(onChange).toHaveBeenCalledWith([ownedProject.group_id, adminProject.group_id]);
    });
});
