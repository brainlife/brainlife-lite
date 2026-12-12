import { choose, dataset } from './VisualizeDatatypeButton.testSetup';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import VisualizeDatatypeButton from './VisualizeDatatypeButton';

describe('visualizer menu errors', () => {
    it('shows the error in the viewer modal when opening a dataset without an id fails', async () => {
        render(
            <VisualizeDatatypeButton dataset={{ ...dataset, _id: undefined } as unknown as IDataset} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );

        await choose('HTML Viewer');

        expect(await screen.findByText('No dataset id')).toBeVisible();
    });
});
