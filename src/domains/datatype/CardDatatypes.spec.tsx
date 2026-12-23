import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import CardDatatypes from './CardDatatypes';

const useDashboardDatatypes = vi.hoisted(() => vi.fn());
vi.mock('./useDashboardDatatypes', () => ({ default: useDashboardDatatypes }));
vi.mock('@/domains/project/useDashboardProjects', () => ({ default: () => ({ projects: [] }) }));

const totals = Array.from({ length: 8 }, (_, index) => ({ datatypeId: `t${index}`, size: 1000, subjects: 3 }));

function setup(state: { totals: object[]; isLoading: boolean }, fillHeight = false) {
    useDashboardDatatypes.mockReturnValue({ nameOf: (id: string) => `neuro/${id}`, ...state });
    render(<CardDatatypes userId="viewer" fillHeight={fillHeight} />);
}

it('shows neither datatypes nor the empty text while loading', () => {
    setup({ totals: [], isLoading: true });
    expect(screen.queryByText('No datasets in your projects yet.')).not.toBeInTheDocument();
});

it('shows the empty text without datatypes', () => {
    setup({ totals: [], isLoading: false });
    expect(screen.getByText('No datasets in your projects yet.')).toBeInTheDocument();
});

it('lists the six largest datatypes and sums up the rest', () => {
    setup({ totals, isLoading: false });
    expect(screen.getAllByText(/^neuro\//)).toHaveLength(6);
    expect(screen.getByText('+ 2 more datatypes · 2 kB')).toBeInTheDocument();
});

it('lists every datatype when it fills the height', () => {
    setup({ totals, isLoading: false }, true);
    expect(screen.getAllByText(/^neuro\//)).toHaveLength(8);
    expect(screen.queryByText(/more datatypes/)).not.toBeInTheDocument();
});
