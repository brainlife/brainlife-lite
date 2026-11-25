import { describe, expect, it } from 'vitest';
import { readmeToMarkdown } from './AppReadme.helpers';

const repo = { github: 'brainlife/app-freesurfer', branch: '7.3.2' };

describe('readmeToMarkdown', () => {
    it('removes HTML comments', () => {
        const text = '<!-- generated -->\n**Summary**\n<!-- brainlife-app:end -->\n';
        expect(readmeToMarkdown(text)).toBe('**Summary**\n');
    });

    it('turns a centred HTML title into a Markdown heading', () => {
        expect(readmeToMarkdown('<h1 align="center">FreeSurfer recon-all</h1>\n')).toBe('# FreeSurfer recon-all\n');
    });

    it('turns linked HTML badges into Markdown badges', () => {
        const text =
            '<p align="center">\n' +
            '  <a href="https://doi.org/10.25663/brainlife.app.664"><img src="https://img.shields.io/badge/Brainlife-664-blue.svg" alt="Run on brainlife.io"></a>\n' +
            '  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-lightgrey.svg" alt="MIT license"></a>\n' +
            '</p>\n';
        expect(readmeToMarkdown(text, repo)).toBe(
            '[![Run on brainlife.io](https://img.shields.io/badge/Brainlife-664-blue.svg)](https://doi.org/10.25663/brainlife.app.664)\n' +
                '[![MIT license](https://img.shields.io/badge/License-MIT-lightgrey.svg)](https://github.com/brainlife/app-freesurfer/blob/7.3.2/LICENSE)\n'
        );
    });

    it('keeps separate HTML paragraphs as separate Markdown paragraphs', () => {
        const text =
            '<p align="center">\n  One line.\n</p>\n\n<p align="center">\n  <img src="https://x/b.svg" alt="b">\n</p>\n';
        expect(readmeToMarkdown(text)).toBe('  One line.\n\n![b](https://x/b.svg)\n');
    });

    it('turns HTML paragraphs and images into Markdown and points relative images at GitHub', () => {
        const text = '<p align="center">\n  <img src="docs/fscortex.png" alt="Cortex" width="240">\n</p>\n';
        expect(readmeToMarkdown(text, repo)).toBe(
            '![Cortex](https://raw.githubusercontent.com/brainlife/app-freesurfer/7.3.2/docs/fscortex.png)\n'
        );
    });

    it('shows collapsible sections open, with the summary as a bold line', () => {
        const text = '<details>\n<summary><b>⚙️ Parameters</b> (8)</summary>\n\n| a | b |\n\n</details>\n';
        expect(readmeToMarkdown(text)).toBe('**⚙️ Parameters** (8)\n\n| a | b |\n');
    });

    it('keeps the text of small print', () => {
        expect(readmeToMarkdown('<sub>Funded by the NSF.</sub>\n')).toBe('Funded by the NSF.\n');
    });

    it('points relative Markdown links and images at the App branch', () => {
        const text = '[MIT](LICENSE) ![logo](./docs/logo.png) [web](https://brainlife.io) [top](#usage)\n';
        expect(readmeToMarkdown(text, repo)).toBe(
            '[MIT](https://github.com/brainlife/app-freesurfer/blob/7.3.2/LICENSE) ' +
                '![logo](https://raw.githubusercontent.com/brainlife/app-freesurfer/7.3.2/docs/logo.png) ' +
                '[web](https://brainlife.io) [top](#usage)\n'
        );
    });

    it('leaves plain Markdown unchanged', () => {
        const text = '# Title\n\nSome *text* with `code` and a [link](https://example.com).\n';
        expect(readmeToMarkdown(text, repo)).toBe(text);
    });
});
