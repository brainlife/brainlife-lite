import { dataset } from '@/domains/datasetViewer/VisualizeDatatypeButton.testSetup';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@/domains/task/Task.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';

import { ProcessEditorInventoryDataItem } from '@/features/ProjectProcessEditor/components/ProcessEditorInventoryItem';

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { jwt: 'token', payload: { sub: 'user-1' } }, refreshJwt: vi.fn() }),
}));

describe('ProcessEditorInventoryDataItem viewer', () => {
    it.each(['File Viewer', 'HTML Viewer'])(
        'keeps the inventory %s modal mounted after closing its menus',
        async (name) => {
            const node = {
                producerTaskId: 'task',
                producerStatus: ETaskStatus.FINISHED,
                dataset,
                datatypeTags: [],
                annotations: [],
                output: { id: 'report', subdir: 'report', datatype: 'html-type' },
            } as unknown as ProcessGraphDataNode;
            render(<ProcessEditorInventoryDataItem node={node} selected={false} onFocus={vi.fn()} />);
            fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
            fireEvent.click(await screen.findByRole('menuitem', { name: 'Visualize' }));
            fireEvent.click(await screen.findByRole('menuitem', { name }));
            await waitFor(() =>
                expect(screen.getByTitle(name)).toHaveAttribute('src', expect.stringContaining('/view/task/'))
            );
            expect(screen.getByRole('button', { name: 'Close viewer modal' })).toBeVisible();
        }
    );
});
