import { describe, expect, it } from 'vitest';
import type { S3Item } from '../s3.helpers';
import {
    generateIframeContent,
    getAdjacentImageUrls,
    getNextFileIndex,
    getPreviousFileIndex,
    isImageFile,
    isTiffFile,
} from './S3PreviewModal.helpers';

const file = (name: string): S3Item => ({ name, path: name, type: 'file', selected: false });

describe('file kind checks', () => {
    it('recognises images by extension, ignoring case', () => {
        expect(isImageFile('a.PNG')).toBe(true);
        expect(isImageFile('a.tif')).toBe(true);
        expect(isImageFile('a.nii.gz')).toBe(false);
        expect(isImageFile('noextension')).toBe(false);
    });

    it('recognises tiff files only', () => {
        expect(isTiffFile('a.TIF')).toBe(true);
        expect(isTiffFile('a.tiff')).toBe(true);
        expect(isTiffFile('a.png')).toBe(false);
    });
});

describe('file navigation indexes', () => {
    it('wraps around at both ends', () => {
        expect(getPreviousFileIndex(2, 5)).toBe(1);
        expect(getPreviousFileIndex(0, 5)).toBe(4);
        expect(getNextFileIndex(2, 5)).toBe(3);
        expect(getNextFileIndex(4, 5)).toBe(0);
    });
});

describe('getAdjacentImageUrls', () => {
    const files = [file('a.png'), file('b.txt'), file('c.jpg'), file('d.gif')];
    const urlFor = (name: string) => `url/${name}`;

    it('returns the next then previous image, skipping non-images', () => {
        expect(getAdjacentImageUrls(files, 1, urlFor)).toEqual(['url/c.jpg', 'url/a.png']);
        expect(getAdjacentImageUrls(files, 0, urlFor)).toEqual(['url/d.gif']);
    });

    it('wraps around the list and drops empty urls', () => {
        expect(getAdjacentImageUrls(files, 3, urlFor)).toEqual(['url/a.png', 'url/c.jpg']);
        expect(getAdjacentImageUrls(files, 3, (name) => (name === 'a.png' ? '' : urlFor(name)))).toEqual(['url/c.jpg']);
    });
});

describe('generateIframeContent', () => {
    it('shows an error page naming the file when there is no url', () => {
        const html = generateIframeContent(file('a.png'), '');
        expect(html).toContain('<title>Error</title>');
        expect(html).toContain('Could not generate valid URL for file: a.png');
    });

    it('shows an image viewer with the file name escaped for quotes', () => {
        const html = generateIframeContent(file(`o'"x.png`), 'https://s3/x.png');
        expect(html).toContain('<title>Image Viewer</title>');
        expect(html).toContain('src="https://s3/x.png"');
        expect(html).toContain(`alt="o\\'\\"x.png"`);
    });

    it('explains that other files cannot be previewed, with their extension', () => {
        const html = generateIframeContent(file('notes.txt'), 'https://s3/notes.txt');
        expect(html).toContain('<title>Unsupported File</title>');
        expect(html).toContain('Preview not supported for .txt files');
        expect(html).toContain('<strong>notes.txt</strong>');
    });
});
