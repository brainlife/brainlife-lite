import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import FilteredSubjectSessionDisplayTable from './FilteredSubjectSessionDisplayTable';

const datasetsQuery = vi.hoisted(() => ({ current: {} }));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => datasetsQuery.current,
}));

const renderTable = (datasets: object[], subjectFilterRegex?: string) => {
    datasetsQuery.current = { data: { datasets }, isLoading: false, isError: false };
    render(
        <FilteredSubjectSessionDisplayTable
            projectId="project-1"
            subjectFilterRegex={subjectFilterRegex}
            sessionFilterRegex={undefined}
        />
    );
};

describe('FilteredSubjectSessionDisplayTable', () => {
    it('lists each subject and session', () => {
        renderTable([{ meta: { subject: '01', session: 'baseline' } }]);
        expect(screen.getByRole('cell', { name: '01' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'baseline' })).toBeInTheDocument();
    });

    it('says when there are no subjects', () => {
        renderTable([{ meta: {} }]);
        expect(screen.getByText('No subjects')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });

    it('reports an invalid filter instead of an empty list', () => {
        renderTable([{ meta: { subject: '01' } }], '[');
        expect(screen.getByText('Invalid regex!')).toBeInTheDocument();
        expect(screen.queryByText('No subjects')).not.toBeInTheDocument();
    });
});
