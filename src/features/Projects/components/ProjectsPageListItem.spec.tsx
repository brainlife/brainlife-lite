import projectsAdminsApiResponse from '@/../tests/Projects/fixtures/projectsAdminsApiResponse';
import TestingBrowserRouterWrapper from '@/../tests/utils/TestingBrowserRouterWrapper';
import ProjectsPageListItem from '@features/Projects/components/ProjectsPageListItem';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { PropsWithChildren } from 'react';

vi.mock('@/hooks/datatypeQueries', () => ({
    datatypeQueries: {
        datatypeMap: () => ({
            queryKey: ['datatypes', 'map'],
            queryFn: async () => new Map(),
        }),
    },
}));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { sub: 2 } } }),
}));

// ApexCharts needs ResizeObserver / DOM APIs that jsdom lacks
vi.mock('@/components/DonutChart', () => ({
    __esModule: true,
    default: () => null,
    buildStatusSegments: () => [],
}));

const project = projectsAdminsApiResponse.projects[0];

function TestWrapper({ children }: PropsWithChildren) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
        },
    });

    return (
        <QueryClientProvider client={queryClient}>
            <TestingBrowserRouterWrapper>{children}</TestingBrowserRouterWrapper>
        </QueryClientProvider>
    );
}

describe('ProjectsPageListItem', () => {
    it('should render', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestWrapper });
    });

    it('should show the project name', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText(`${project.name}`)).toBeInTheDocument();
    });

    it('should show the number of subjects', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('0 subjects')).toBeInTheDocument();
    });

    it('should show the number of data objects', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('0 data objects')).toBeInTheDocument();
    });

    it('should show private access', () => {
        render(<ProjectsPageListItem {...project} access="private" />, {
            wrapper: TestWrapper,
        });
        expect(screen.getByText('Private')).toBeInTheDocument();
    });

    it('should show public access without a lock label', () => {
        render(<ProjectsPageListItem {...project} access="public" />, {
            wrapper: TestWrapper,
        });
        expect(screen.getByText('Public')).toBeInTheDocument();
        expect(screen.queryByText('Private')).not.toBeInTheDocument();
    });

    it('should show data agreements and public resources', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('2 data agreements')).toBeInTheDocument();
        expect(screen.getByText('Public resources')).toBeInTheDocument();
        expect(screen.getByText('Group 5')).toBeInTheDocument();
    });

    it('should show owner membership when the current user owns the project', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('Owner')).toBeInTheDocument();
    });

    it('should show admin membership when the current user is an admin but not the owner', () => {
        render(<ProjectsPageListItem {...project} user_id="99" admins={['2']} members={[]} guests={[]} />, {
            wrapper: TestWrapper,
        });
        expect(screen.getByText('Admin')).toBeInTheDocument();
        expect(screen.queryByText('Owner')).not.toBeInTheDocument();
    });
});
