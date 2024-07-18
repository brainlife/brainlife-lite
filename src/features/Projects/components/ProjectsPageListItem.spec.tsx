import projectsAdminsApiResponse from '@/../tests/Projects/fixtures/projectsAdminsApiResponse';
import TestingBrowserRouterWrapper from '@/../tests/utils/TestingBrowserRouterWrapper';
import { IDonutChartSegment } from '@components/DonutChart';
import ProjectsPageListItem from '@features/Projects/components/ProjectsPageListItem';
import { render, screen } from '@testing-library/react';

vi.mock('@components/DonutChart', () => ({
    default: (props: { segments: IDonutChartSegment[]; height?: string; width?: string }) => {
        return (
            <div>
                {props.segments.map((segment, index) => (
                    <div key={index}>
                        {segment.label} | {segment.value} | {segment.color}
                    </div>
                ))}
            </div>
        );
    },
}));
const project = projectsAdminsApiResponse.projects[0];

describe('ProjectsPageListItem', () => {
    it('should render', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestingBrowserRouterWrapper });
    });

    it('should show the owner', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestingBrowserRouterWrapper });
        expect(screen.getByText(`Owner: ${project.user_id}`)).toBeInTheDocument();
    });

    it('should show the project name', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestingBrowserRouterWrapper });
        expect(screen.getByText(`${project.name}`)).toBeInTheDocument();
    });

    it('should show the number of subjects', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestingBrowserRouterWrapper });
        expect(screen.getByText(`0 subjects`)).toBeInTheDocument();
    });
    it('should show the number of data objects', () => {
        render(<ProjectsPageListItem {...project} />, { wrapper: TestingBrowserRouterWrapper });
        expect(screen.getByText(`0 data objects (0 B)`)).toBeInTheDocument();
    });

    it('should show the icon if its private', () => {
        const { container } = render(<ProjectsPageListItem {...project} access="private" />, {
            wrapper: TestingBrowserRouterWrapper,
        });
        expect(container.querySelector('.lucide-lock-keyhole')).toBeInTheDocument();
    });

    it('should show the icon if its private', () => {
        const { container } = render(<ProjectsPageListItem {...project} access="public" />, {
            wrapper: TestingBrowserRouterWrapper,
        });
        expect(container.querySelector('.lucide-lock-keyhole')).not.toBeInTheDocument();
    });
});
