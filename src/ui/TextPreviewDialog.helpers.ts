import { escapeRegExp } from '@/lib/escapeRegExp';

export const MAX_PREVIEW_BYTES = 1024 * 1024;

const TEXT_PREVIEW_EXTENSIONS = new Set([
    'txt',
    'text',
    'md',
    'markdown',
    'py',
    'sh',
    'bash',
    'json',
    'jsonld',
    'csv',
    'tsv',
    'log',
    'err',
    'out',
    'stdout',
    'stderr',
    'yaml',
    'yml',
    'xml',
]);

const TEXT_PREVIEW_NAMES = new Set([
    'readme',
    'license',
    'dockerfile',
    'makefile',
    'main',
    'run',
    'stdout',
    'stderr',
    'exit-code',
    'jobid',
    'pid',
    '.gitignore',
    '.dockerignore',
    'config.json.sample',
]);

export type PreviewKind = 'text' | 'json' | 'markdown' | 'code';

const MONACO_LANGUAGES: Record<string, string> = {
    py: 'python',
    sh: 'shell',
    bash: 'shell',
};

function getFileExtension(fileName: string) {
    const basename = fileName.split('/').filter(Boolean).pop() || fileName;
    const lowerName = basename.toLowerCase();
    const parts = lowerName.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
}

export function getLanguageLabel(fileName: string, previewKind: PreviewKind) {
    if (previewKind === 'json') return 'JSON';
    if (previewKind === 'markdown') return 'Markdown';

    const ext = getFileExtension(fileName);
    const extensionLabels: Record<string, string> = {
        py: 'Python',
        sh: 'Shell',
        bash: 'Shell',
        txt: 'Text',
        text: 'Text',
        log: 'Log',
        err: 'Log',
        out: 'Log',
        stdout: 'Log',
        stderr: 'Log',
        yaml: 'YAML',
        yml: 'YAML',
        xml: 'XML',
        csv: 'CSV',
        tsv: 'TSV',
    };

    return extensionLabels[ext] || 'Text';
}

export function getMonacoLanguage(fileName: string) {
    const ext = getFileExtension(fileName);
    return MONACO_LANGUAGES[ext] ?? 'plaintext';
}

export function getSearchMatchRanges(text: string, query: string) {
    if (!query.trim()) return [] as Array<{ start: number; end: number }>;
    const ranges: Array<{ start: number; end: number }> = [];
    const matcher = new RegExp(escapeRegExp(query), 'gi');
    let result = matcher.exec(text);
    while (result) {
        ranges.push({ start: result.index, end: result.index + result[0].length });
        result = matcher.exec(text);
    }
    return ranges;
}

export function getSearchHighlightedHtml(
    text: string,
    ranges: Array<{ start: number; end: number }>,
    activeIndex: number
) {
    if (!ranges.length) return escapeHtml(text);
    let cursor = 0;
    let html = '';
    ranges.forEach((range, index) => {
        html += escapeHtml(text.slice(cursor, range.start));
        const cls = index === activeIndex ? 'search-match search-match-active' : 'search-match';
        html += `<mark class="${cls}" data-match-index="${index}">${escapeHtml(text.slice(range.start, range.end))}</mark>`;
        cursor = range.end;
    });
    html += escapeHtml(text.slice(cursor));
    return html;
}

export function isTextPreviewableFile(fileName: string) {
    const basename = fileName.split('/').filter(Boolean).pop() || fileName;
    const lowerName = basename.toLowerCase();

    if (TEXT_PREVIEW_NAMES.has(lowerName)) return true;

    const parts = lowerName.split('.');
    const extension = parts.length > 1 ? parts[parts.length - 1] : '';
    return TEXT_PREVIEW_EXTENSIONS.has(extension);
}

function isMarkdownFile(fileName: string) {
    const basename = fileName.split('/').filter(Boolean).pop() || fileName;
    const lowerName = basename.toLowerCase();
    return /^readme(?:\.[^./]+)?$/i.test(basename) || lowerName.endsWith('.md') || lowerName.endsWith('.markdown');
}

function isJsonFile(fileName: string, contentType: string) {
    const lowerName = fileName.toLowerCase();
    return (
        lowerName.endsWith('.json') ||
        lowerName.endsWith('.jsonld') ||
        lowerName.endsWith('/config.json.sample') ||
        lowerName === 'config.json.sample' ||
        contentType.includes('application/json')
    );
}

function tryFormatJson(content: string) {
    try {
        const parsed = JSON.parse(content) as unknown;
        return JSON.stringify(parsed, null, 2);
    } catch {
        return null;
    }
}

export function prepareTextPreview(
    content: string,
    fileName: string,
    contentType = '',
    allowJsonFormatting = true
): { content: string; kind: PreviewKind } {
    const trimmed = content.trim();
    const shouldTryJson =
        allowJsonFormatting &&
        (isJsonFile(fileName, contentType) ||
            contentType.includes('application/ld+json') ||
            trimmed.startsWith('{') ||
            trimmed.startsWith('['));
    if (shouldTryJson) {
        const formatted = tryFormatJson(content);
        if (formatted !== null) return { content: formatted, kind: 'json' };
    }
    if (isMarkdownFile(fileName)) return { content, kind: 'markdown' };
    return { content, kind: getMonacoLanguage(fileName) !== 'plaintext' ? 'code' : 'text' };
}

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function getHighlightedJsonHtml(value: string) {
    let html = escapeHtml(value);
    html = html.replace(/(&quot;.*?&quot;)(?=\s*:)/g, '<span class="json-key">$1</span>');
    html = html.replace(/:\s*(&quot;.*?&quot;)/g, ': <span class="json-string">$1</span>');
    html = html.replace(/:\s*(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g, ': <span class="json-number">$1</span>');
    html = html.replace(/:\s*(true|false)\b/g, ': <span class="json-boolean">$1</span>');
    html = html.replace(/:\s*(null)\b/g, ': <span class="json-null">$1</span>');
    return html;
}

export function isProbablyBinary(bytes: Uint8Array, contentType: string) {
    if (/^text\//i.test(contentType)) return false;
    if (/application\/(json|xml|yaml|x-yaml|javascript|x-javascript|csv|x-ndjson)/i.test(contentType)) return false;

    const sampleSize = Math.min(bytes.length, 8192);
    let suspicious = 0;

    for (let index = 0; index < sampleSize; index += 1) {
        const byte = bytes[index];
        if (byte === 0) return true;
        const isWhitespace = byte === 9 || byte === 10 || byte === 13;
        const isPrintableAscii = byte >= 32 && byte <= 126;
        const isExtended = byte >= 128;
        if (!isWhitespace && !isPrintableAscii && !isExtended) suspicious += 1;
    }

    return suspicious / sampleSize > 0.15;
}
