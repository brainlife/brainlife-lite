import { render, screen } from '@testing-library/react';
import { useRecentTaskUpdates } from '../hooks/useRecentTaskUpdates';
import CardUpdates from './CardUpdates';

vi.mock('../hooks/useRecentTaskUpdates', () => ({ useRecentTaskUpdates: vi.fn() }));
vi.mock('../hooks/useAutomationStatus', () => ({ default: () => ({ data: [], isLoading: false, isError: false }) }));
vi.mock('./CardLatestUpdatesItem', () => ({ default: () => null }));

const mockUseRecentTaskUpdates = vi.mocked(useRecentTaskUpdates);

describe('CardUpdates empty state', () => {
    it('shows an empty message when every period has no updates', () => {
        mockUseRecentTaskUpdates.mockReturnValue({
            data: { today: [], yesterday: [], pastWeek: [], pastMonth: [] },
            isLoading: false,
            isError: false,
        });
        render(<CardUpdates />);
        expect(screen.getByText('No recent updates')).toBeInTheDocument();
    });

    it('shows the empty message when the user has no projects or instances and the dependent queries never run', () => {
        mockUseRecentTaskUpdates.mockReturnValue({ data: null, isLoading: false, isError: false });
        render(<CardUpdates />);
        expect(screen.getByText('No recent updates')).toBeInTheDocument();
    });

    it('does not show the empty message while loading or on error', () => {
        mockUseRecentTaskUpdates.mockReturnValue({ data: null, isLoading: true, isError: false });
        const { rerender } = render(<CardUpdates />);
        expect(screen.queryByText('No recent updates')).not.toBeInTheDocument();

        mockUseRecentTaskUpdates.mockReturnValue({ data: null, isLoading: false, isError: true });
        rerender(<CardUpdates />);
        expect(screen.queryByText('No recent updates')).not.toBeInTheDocument();
    });
});
