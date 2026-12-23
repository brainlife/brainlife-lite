import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import ResourceProjectsEditor from './ResourceProjectsEditor';

const {
    USER_SUB,
    organizationProjects,
    byOrganization,
    userProjects,
    queryState,
    ownedProject,
    adminProject,
    memberProject,
    guestProject,
} = vi.hoisted(() => {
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

    // an organization's projects: one the user administers, one already enabled, one neither
    const organizationProjects = {
        data: [
            {
                ...project({ _id: 'org-admin', name: 'Org Admin Project', group_id: 50 }),
                user_id: '7',
                admins: [String(USER_SUB)],
            },
            { ...project({ _id: 'org-enabled', name: 'Org Enabled Project', group_id: 60 }), user_id: '7' },
            { ...project({ _id: 'org-other', name: 'Org Other Project', group_id: 70 }), user_id: '7' },
        ],
        isLoading: false,
    };

    return {
        USER_SUB,
        organizationProjects,
        byOrganization: vi.fn((organizationId?: string) => ({
            queryKey: ['projects', 'byOrganization', organizationId ?? ''],
        })),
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
});

vi.mock('@/domains/project/projectQueries', () => ({
    projectQueries: {
        list: {
            userProjects: (userSub: string | undefined) => userProjects(userSub),
        },
        byOrganization: (organizationId: string | undefined) => byOrganization(organizationId),
    },
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: (options: { queryKey: string[] }) =>
        options.queryKey.includes('byOrganization') ? organizationProjects : queryState,
}));

function renderEditor(groupIds: number[] = [], onChange = vi.fn()) {
    return render(
        <ThemeProvider theme={theme}>
            <ResourceProjectsEditor groupIds={groupIds} userSub={String(USER_SUB)} onChange={onChange} />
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

    it('lists only the organization projects the user administers or that are already enabled, for an organization resource', () => {
        const onChange = vi.fn();
        render(
            <ThemeProvider theme={theme}>
                <ResourceProjectsEditor
                    groupIds={[60]}
                    userSub={String(USER_SUB)}
                    onChange={onChange}
                    organizationId="org-1"
                />
            </ThemeProvider>
        );

        expect(byOrganization).toHaveBeenCalledWith('org-1');
        expect(screen.getByRole('button', { name: 'Org Enabled Project' })).toBeInTheDocument();

        openProjectOptions();

        expect(screen.getByRole('option', { name: 'Org Admin Project' })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: 'Org Other Project' })).not.toBeInTheDocument();
        expect(screen.queryByRole('option', { name: ownedProject.name })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('option', { name: 'Org Admin Project' }));
        expect(onChange).toHaveBeenCalledWith([60, 50]);
    });
});
