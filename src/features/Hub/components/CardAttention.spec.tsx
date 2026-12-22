import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import CardAttention from './CardAttention';

const attention = vi.hoisted(() => ({ value: { items: [] as object[], isLoading: false } }));
vi.mock('../hooks/useDashboardAttention', () => ({ default: () => attention.value }));

const items = [1, 2, 3, 4, 5].map((index) => ({
    key: `k${index}`,
    severity: 'error',
    title: `Failure ${index}`,
    detail: '',
    action: 'Open',
    to: '/',
}));
const showCard = (scope?: object) =>
    render(<CardAttention userId="u" scope={scope as never} emptyText="All clear" />, { wrapper: MemoryRouter });

beforeEach(() => {
    attention.value = { items, isLoading: false };
});

it('shows neither the items nor the empty text while loading', () => {
    attention.value = { items: [], isLoading: true };
    showCard();
    expect(screen.queryByText('All clear')).not.toBeInTheDocument();
});

it('shows the empty text when nothing needs attention', () => {
    attention.value = { items: [], isLoading: false };
    showCard();
    expect(screen.getByText('All clear')).toBeInTheDocument();
});

it('lists every item without a scope', () => {
    showCard();
    expect(screen.getAllByText(/^Failure/)).toHaveLength(5);
    expect(screen.queryByRole('button', { name: /^Show/ })).not.toBeInTheDocument();
});

it('lists four items in a scope until all are asked for, and stays open through a reload', () => {
    const scope = { projectId: 'p' };
    const { rerender } = showCard(scope);
    expect(screen.getAllByText(/^Failure/)).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: 'Show all (5)' }));
    expect(screen.getAllByText(/^Failure/)).toHaveLength(5);

    attention.value = { items, isLoading: true };
    rerender(<CardAttention userId="u" scope={scope as never} />);
    expect(screen.queryByText(/^Failure/)).not.toBeInTheDocument();
    attention.value = { items, isLoading: false };
    rerender(<CardAttention userId="u" scope={scope as never} />);
    expect(screen.getByRole('button', { name: 'Show fewer' })).toBeInTheDocument();
});
