import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import S3FilterBar from './S3FilterBar';

it('reports typing in each filter to its own callback', () => {
    const onNameFilterChange = vi.fn();
    const onTypeFilterChange = vi.fn();
    render(
        <S3FilterBar
            nameFilter=""
            typeFilter=""
            isDownloadPending={false}
            onNameFilterChange={onNameFilterChange}
            onTypeFilterChange={onTypeFilterChange}
        />
    );
    fireEvent.change(screen.getByLabelText('Filter by name'), { target: { value: 'a' } });
    fireEvent.change(screen.getByLabelText('Filter by extension'), { target: { value: 'b' } });
    expect(onNameFilterChange).toHaveBeenCalledWith('a');
    expect(onTypeFilterChange).toHaveBeenCalledWith('b');
    expect(screen.queryByText('pending!')).not.toBeInTheDocument();
});

it('shows the pending marker while a download is pending', () => {
    render(
        <S3FilterBar
            nameFilter=""
            typeFilter=""
            isDownloadPending
            onNameFilterChange={vi.fn()}
            onTypeFilterChange={vi.fn()}
        />
    );
    expect(screen.getByText('pending!')).toBeInTheDocument();
});
