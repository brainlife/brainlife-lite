import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { IProcessEditorAppNodeData } from '@/domains/instance/ProcessGraph.model';
import ProcessEditorNodeModalApp from './ProcessEditorNodeModalApp';

const productQuery = vi.hoisted(() => ({ current: {} }));

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { jwt: 'token' } }) }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: { name: 'Tracking' }, isLoading: false, isError: false }),
}));
vi.mock('@/domains/task/useGetProductByTaskId', () => ({ default: () => productQuery.current }));
vi.mock('@/ui/ExpandableText', () => ({ default: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock('@/domains/task/Product', () => ({ default: () => <div>product</div> }));
vi.mock('@/domains/taskRun/SidePanelTaskRun', () => ({ default: () => <div>run details</div> }));

const renderResult = (query: object) => {
    productQuery.current = query;
    render(
        <ProcessEditorNodeModalApp
            data={{ appId: 'app-1', task: { _id: 'task-1' } } as unknown as IProcessEditorAppNodeData}
        />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Result' }));
};

describe('ProcessEditorNodeModalApp result', () => {
    it('shows a spinner while the result loads', () => {
        renderResult({ data: undefined, isLoading: true, isError: false });
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('shows the error over a cached result', () => {
        renderResult({ data: {}, isLoading: false, isError: true });
        expect(screen.getByText('There was an error retrieving the result for this app')).toBeInTheDocument();
        expect(screen.queryByText('product')).not.toBeInTheDocument();
    });

    it('shows the result', () => {
        renderResult({ data: {}, isLoading: false, isError: false });
        expect(screen.getByText('product')).toBeInTheDocument();
    });

    it('says when there is no result, and can switch to the run', () => {
        renderResult({ data: null, isLoading: false, isError: false });
        expect(screen.getByText('No result for this app')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Run config and logs' }));
        expect(screen.getByText('run details')).toBeInTheDocument();
        expect(screen.queryByText('No result for this app')).not.toBeInTheDocument();
    });
});
