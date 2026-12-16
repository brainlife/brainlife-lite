import { describe, expect, it } from 'vitest';
import { formatS3Date, isPreviewableItem, isVisualizableItem, S3Item } from './s3.helpers';

const item = (name: string, type: S3Item['type'] = 'file'): S3Item => ({ name, path: name, type, selected: false });

describe('isVisualizableItem', () => {
    it('accepts image and neuroimaging files by extension, in any case', () => {
        expect(isVisualizableItem(item('scan.TIF'), '')).toBe(true);
        expect(isVisualizableItem(item('brain.nii.gz'), '')).toBe(true);
        expect(isVisualizableItem(item('notes.txt'), '')).toBe(false);
    });

    it('accepts a Zarr slice folder only inside a .zarr path', () => {
        expect(isVisualizableItem(item('Slice_3', 'folder'), 'data/volume.zarr/')).toBe(true);
        expect(isVisualizableItem(item('Slice_3', 'folder'), 'data/')).toBe(false);
        expect(isVisualizableItem(item('scan.tif', 'folder'), 'data/')).toBe(false);
    });
});

describe('isPreviewableItem', () => {
    it('accepts visualizable items and text files', () => {
        expect(isPreviewableItem(item('scan.png'), '')).toBe(true);
        expect(isPreviewableItem(item('README.md'), '')).toBe(true);
        expect(isPreviewableItem(item('archive.zip'), '')).toBe(false);
    });

    it('does not treat a folder with a text name as previewable', () => {
        expect(isPreviewableItem(item('notes.txt', 'folder'), '')).toBe(false);
    });
});

describe('formatS3Date', () => {
    it('returns an empty string for a missing or invalid date', () => {
        expect(formatS3Date('')).toBe('');
        expect(formatS3Date('not a date')).toBe('');
    });

    it('formats a valid date with month, day, year and time', () => {
        const date = '2024-03-05T14:07:00';
        expect(formatS3Date(date)).toBe(
            new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            })
        );
        expect(formatS3Date(date)).toMatch(/Mar 5, 2024/);
    });
});
