import { describe, expect, it } from 'vitest';
import { NAVIGATE_TOOLS } from './useAssistant';

describe('NAVIGATE_TOOLS', () => {
    it('opens a project at the overview tab by default', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: 'p1' })).toBe('/projects/p1/overview');
    });

    it('opens a project at a requested tab', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: 'p1', tab: 'data' })).toBe('/projects/p1/data');
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: 'p1', tab: 'processing/processes' })).toBe(
            '/projects/p1/processing/processes'
        );
    });

    it('falls back to overview for unknown or excluded tabs', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: 'p1', tab: 'nope' })).toBe('/projects/p1/overview');
        // 'analysis'/'publications' are deliberately not navigable (Chakra global CSS leak)
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: 'p1', tab: 'analysis' })).toBe('/projects/p1/overview');
    });

    it('opens the data browser for datasets', () => {
        expect(NAVIGATE_TOOLS.ui_open_dataset({ projectId: 'p1' })).toBe('/projects/p1/data');
        expect(NAVIGATE_TOOLS.ui_open_dataset({ projectId: 'p1', datasetId: 'd1' })).toBe('/projects/p1/data/d1');
    });

    it('opens the pipeline builder', () => {
        expect(NAVIGATE_TOOLS.ui_open_pipeline({ projectId: 'p1' })).toBe('/projects/p1/processing/pipeline');
    });

    it('returns null without a projectId', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({})).toBeNull();
        expect(NAVIGATE_TOOLS.ui_open_dataset({})).toBeNull();
        expect(NAVIGATE_TOOLS.ui_open_pipeline({})).toBeNull();
    });
});
