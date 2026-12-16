import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ITask } from '@/domains/instance/Instance.model';
import SidePanelTaskEffectiveConfig from './SidePanelTaskEffectiveConfig';

const task: ITask = {
    _id: 'batch-task',
    config: {
        input: 's3://example/data.ome.zarr',
        sample_elements: 64,
        _inputs: [
            {
                id: 'data',
                source: {
                    type: 'remote',
                    token: 'do-not-show',
                    url: 'https://bucket.example/data?X-Amz-Signature=do-not-show',
                },
            },
        ],
    } as unknown as NonNullable<ITask['config']>,
};

describe('effective config panel', () => {
    beforeEach(() => {
        vi.stubGlobal('navigator', {
            ...navigator,
            clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
        });
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it('renders and copies only the redacted execution snapshot', async () => {
        render(<SidePanelTaskEffectiveConfig task={task} />);
        fireEvent.click(screen.getByText('config.json'));

        const output = screen.getByLabelText('Effective config JSON');
        expect(output).toHaveTextContent('s3://example/data.ome.zarr');
        expect(output).toHaveTextContent('[REDACTED]');
        expect(output).not.toHaveTextContent('do-not-show');

        fireEvent.click(screen.getByRole('button', { name: 'Copy JSON' }));
        await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledOnce());
        const copied = vi.mocked(navigator.clipboard.writeText).mock.calls[0][0] as string;
        expect(copied).toContain('"_inputs"');
        expect(copied).toContain('[REDACTED]');
        expect(copied).not.toContain('do-not-show');
    });

    it('searches the displayed JSON without changing copied output', () => {
        render(<SidePanelTaskEffectiveConfig task={task} />);
        fireEvent.click(screen.getByText('config.json'));
        fireEvent.change(screen.getByLabelText('Search config'), { target: { value: 'sample_elements' } });

        expect(screen.getByRole('status')).toHaveTextContent('1 matching line');
        expect(screen.getByLabelText('Effective config JSON')).toHaveTextContent('sample_elements');
        expect(screen.getByLabelText('Effective config JSON')).not.toHaveTextContent('_inputs');
    });
});
