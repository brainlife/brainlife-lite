import { describe, expect, it } from 'vitest';
import {
    getSearchHighlightedHtml,
    getSearchMatchRanges,
    isTextPreviewableFile,
    prepareTextPreview,
} from './TextPreviewDialog.helpers';

describe('task text file types', () => {
    it.each([
        'config.json',
        'metrics.jsonld',
        'output/recon-all.log',
        'job.err',
        'job.out',
        'stdout',
        'stderr',
        'slurm.stdout',
        'slurm.stderr',
        'README',
        'README.md',
        'LICENSE',
        'Dockerfile',
        'main',
        'run',
        'exit-code',
        'pid',
        'jobid',
        '.gitignore',
        'config.json.sample',
        'run.bash',
    ])('can preview %s', (path) => {
        expect(isTextPreviewableFile(path)).toBe(true);
    });
    it.each(['brain.nii.gz', 'surface.mgz', 'image.png', 'README.pdf', 'data.bin', 'unknown', 'data.custom'])(
        'does not guess text for %s',
        (path) => {
            expect(isTextPreviewableFile(path)).toBe(false);
        }
    );
});

it('formats complete JSON and preserves a partial excerpt exactly', () => {
    const content = '{"result":true}';
    expect(prepareTextPreview(content, 'result.json')).toEqual({ content: '{\n  "result": true\n}', kind: 'json' });
    expect(prepareTextPreview(content, 'result.json', 'application/json', false)).toEqual({ content, kind: 'text' });
    expect(prepareTextPreview('{"result":', 'result.json')).toEqual({ content: '{"result":', kind: 'text' });
});

it('preserves content-based JSON detection and known code/Markdown types', () => {
    expect(prepareTextPreview('[1,2]', 'output.txt').kind).toBe('json');
    expect(prepareTextPreview('{}', 'config.json.sample').kind).toBe('json');
    expect(prepareTextPreview('print("ok")', 'main.py').kind).toBe('code');
    expect(prepareTextPreview('# Notes', 'README.md').kind).toBe('markdown');
});

it('matches literal search text and escapes markup in highlighted output', () => {
    const content = '<script>worker[1]</script>';
    const ranges = getSearchMatchRanges(content, 'worker[1]');
    expect(ranges).toEqual([{ start: 8, end: 17 }]);
    const html = getSearchHighlightedHtml(content, ranges, 0);
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('>worker[1]</mark>');
    expect(html).not.toContain('<script>');
});
