import { describe, expect, it } from 'vitest';
import { safeIframeUrl } from './Panel.helpers';

describe('safeIframeUrl', () => {
    it('allows https URLs unchanged', () => {
        const url = 'https://neuroglancer-demo.appspot.com/#!%7B%22layout%22:%22xy%22%7D';
        expect(safeIframeUrl(url)).toBe(url);
    });

    it.each([
        'javascript:alert(1)',
        ' JavaScript:alert(1)',
        'java\nscript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'http://example.com',
        '/relative/path',
        '',
        undefined,
        null,
        { toString: () => 'https://example.com' },
    ])('rejects %j', (url) => {
        expect(safeIframeUrl(url)).toBeUndefined();
    });
});
