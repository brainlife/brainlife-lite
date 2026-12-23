import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraph } from '@/domains/instance/ProcessGraph.model';
import SidePanelTaskResults from './SidePanelTaskResults';

const productQuery = vi.hoisted(() => ({ current: {} }));

vi.mock('@/domains/task/useGetProductByTaskId', () => ({ default: () => productQuery.current }));
vi.mock('@/domains/task/Product', () => ({ default: () => <div>product</div> }));
vi.mock('./SidePanelTaskResultOutput', () => ({ default: () => null }));

const renderResults = (query: object) => {
    productQuery.current = query;
    render(
        <SidePanelTaskResults
            appTask={{ _id: 'task-1', name: 'Tracking' } as unknown as ITask}
            graph={{ nodes: [], edges: [] } as unknown as ProcessGraph}
            tasksById={new Map()}
        />
    );
};

describe('SidePanelTaskResults', () => {
    it('shows a spinner while the result loads', () => {
        renderResults({ data: undefined, isLoading: true, isError: false });
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('shows the error over a cached result', () => {
        renderResults({ data: {}, isLoading: false, isError: true });
        expect(screen.getByText('There was an error retrieving the result for this app')).toBeInTheDocument();
        expect(screen.queryByText('product')).not.toBeInTheDocument();
    });

    it('shows the result under the task name', () => {
        renderResults({ data: {}, isLoading: false, isError: false });
        expect(screen.getByText('Tracking Result')).toBeInTheDocument();
        expect(screen.getByText('product')).toBeInTheDocument();
    });

    it('shows nothing when there is no result', () => {
        renderResults({ data: null, isLoading: false, isError: false });
        expect(screen.queryByText('Tracking Result')).not.toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
});
