import { render, screen } from '@testing-library/react';
import DashboardCard from './Card';

describe('DashboardCard', () => {
    it('is a region named by its title, so tests and screen readers can find it', () => {
        render(
            <DashboardCard title="Compute" titleIcon={null}>
                body
            </DashboardCard>
        );
        expect(screen.getByRole('region', { name: 'Compute' })).toHaveTextContent('body');
    });
});
