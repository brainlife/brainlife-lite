import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import ProjectSettings from './ProjectSettings';

const authState = vi.hoisted(() => ({ value: {} as object }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/features/Project/hooks/useProjectEdit', () => ({
    default: () => ({ draft: { agreements: [] }, isDirty: false, handleCancel: vi.fn(), handleSubmit: vi.fn() }),
}));
vi.mock('@/features/Project/components/ProjectSettingsDetails', () => ({ default: () => <div>details form</div> }));
vi.mock('@/features/Project/components/ProjectSettingsAccess', () => ({ default: () => <div>access form</div> }));
vi.mock('@/features/Project/components/ProjectSettingsAgreements', () => ({ default: () => <div>x</div> }));
vi.mock('@/features/Project/components/ProjectSettingsParticipantsInfo', () => ({ default: () => <div>x</div> }));
vi.mock('@/features/Project/components/ProjectSettingsResources', () => ({ default: () => <div>x</div> }));
vi.mock('@/features/Project/components/ProjectSettingsProtocols', () => ({ default: () => <div>protocols form</div> }));

function setup(payload: object, project: object = {}) {
    authState.value = { auth: { payload } };
    const full = { _id: 'p', name: 'P', admins: [], members: [], guests: [], ...project };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], full);
    render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/projects/p/settings']}>
                <Routes>
                    <Route path="/projects/:projectId/settings" element={<ProjectSettings />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

beforeEach(() => vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/'));

it('shows a project admin every tab', () => {
    setup({ sub: 1 }, { admins: ['1'] });
    expect(screen.getByText('Access')).toBeInTheDocument();
    expect(screen.getByText('details form')).toBeInTheDocument();
});

it('shows a platform administrator who is not a project admin the Protocols tab only', () => {
    setup({ sub: 1, scopes: { warehouse: ['admin'] } });
    expect(screen.getByText('Protocols')).toBeInTheDocument();
    expect(screen.queryByText('Access')).toBeNull();
    expect(screen.queryByText('Details')).toBeNull();
    expect(screen.queryByText('details form')).toBeNull();
});

it('refuses everyone else', () => {
    setup({ sub: 1 });
    expect(screen.getByText(/do not have permission/)).toBeInTheDocument();
});
