import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import PublicDatasetsResultsHeader from './PublicDatasetsResultsHeader';

it.each([
    { totalItems: 45, failed: false, partial: false, text: '45 datasets · Showing 21–40' },
    { totalItems: 45, failed: true, partial: true, text: '45 datasets from cache · Showing 21–40' },
    { totalItems: 45, failed: false, partial: true, text: '45 datasets from available sources · Showing 21–40' },
    { totalItems: 0, failed: true, partial: true, text: 'Dataset count unavailable' },
    { totalItems: 0, failed: false, partial: true, text: '0 matches in available sources' },
    { totalItems: 0, failed: false, partial: false, text: '0 datasets' },
])('says "$text"', ({ totalItems, failed, partial, text }) => {
    render(
        <PublicDatasetsResultsHeader
            isLoading={false}
            totalItems={totalItems}
            totalPages={3}
            currentPage={2}
            startIndex={20}
            itemsPerPage={20}
            scopeFailed={failed}
            scopePartial={partial}
            onPageChange={vi.fn()}
        />
    );
    expect(screen.getByRole('status').textContent).toBe(text);
});
