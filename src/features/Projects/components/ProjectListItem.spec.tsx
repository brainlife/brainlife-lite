import projectsAdminsApiResponse from '@/../tests/Projects/fixtures/projectsAdminsApiResponse';
import TestingBrowserRouterWrapper from '@/../tests/utils/TestingBrowserRouterWrapper';
import themeMui from '@/themeMui';
import ProjectListItem from '@features/Projects/components/ProjectListItem';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { PropsWithChildren } from 'react';

vi.mock('@/domains/datatype/datatypeQueries', () => ({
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
            <ThemeProvider theme={themeMui}>
                <TestingBrowserRouterWrapper>{children}</TestingBrowserRouterWrapper>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

describe('ProjectListItem', () => {
    it('should render', () => {
        const { container } = render(<ProjectListItem {...project} />, { wrapper: TestWrapper });
        expect(container).not.toBeEmptyDOMElement();
    });

    it('should show the project name', () => {
        render(<ProjectListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText(`${project.name}`)).toBeInTheDocument();
    });

    it('should show the number of subjects', () => {
        render(<ProjectListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('0 subjects')).toBeInTheDocument();
    });

    it('should show the number of data objects', () => {
        render(<ProjectListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('0 data objects')).toBeInTheDocument();
    });

    it('should show private access', () => {
        render(<ProjectListItem {...project} access="private" />, {
            wrapper: TestWrapper,
        });
        expect(screen.getByLabelText('Private')).toBeInTheDocument();
    });

    it('should show public access without a lock label', () => {
        render(<ProjectListItem {...project} access="public" />, {
            wrapper: TestWrapper,
        });
        expect(screen.getByLabelText('Public')).toBeInTheDocument();
        expect(screen.queryByLabelText('Private')).not.toBeInTheDocument();
    });

    it('should show data agreements and public resources', () => {
        render(<ProjectListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('2 data agreements')).toBeInTheDocument();
        expect(screen.getByText('Public resources')).toBeInTheDocument();
    });

    it('should show owner membership when the current user owns the project', () => {
        render(<ProjectListItem {...project} />, { wrapper: TestWrapper });
        expect(screen.getByText('Owner')).toBeInTheDocument();
    });

    it('should show admin membership when the current user is an admin but not the owner', () => {
        render(<ProjectListItem {...project} user_id="99" admins={['2']} members={[]} guests={[]} />, {
            wrapper: TestWrapper,
        });
        expect(screen.getByText('Admin')).toBeInTheDocument();
        expect(screen.queryByText('Owner')).not.toBeInTheDocument();
    });
});
