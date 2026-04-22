import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    GlobalStyles,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
} from '@mui/material';
import { Close, ContentCopy, Download, NavigateBefore, NavigateNext, Search } from '@mui/icons-material';
import Editor, { OnMount } from '@monaco-editor/react';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MAX_PREVIEW_BYTES = 1024 * 1024;

const TEXT_PREVIEW_EXTENSIONS = new Set([
    'txt',
    'text',
    'md',
    'markdown',
    'py',
    'sh',
    'json',
    'jsonld',
    'csv',
    'tsv',
    'log',
    'yaml',
    'yml',
    'xml',
]);

type PreviewKind = 'text' | 'json' | 'markdown' | 'code';

const MONACO_LANGUAGES: Record<string, string> = {
    py: 'python',
    sh: 'shell',
    bash: 'shell',
};

interface TextPreviewDialogProps {
    open: boolean;
    onClose: () => void;
    fileName: string;
    sourceUrl: string | null;
    onDownload?: () => void;
}

interface LoadedPreview {
    content: string;
    contentType: string;
    byteLength: number;
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function getFileExtension(fileName: string) {
    const basename = fileName.split('/').filter(Boolean).pop() || fileName;
    const lowerName = basename.toLowerCase();
    const parts = lowerName.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
}

function getLanguageLabel(fileName: string, previewKind: PreviewKind) {
    if (previewKind === 'json') return 'JSON';
    if (previewKind === 'markdown') return 'Markdown';

    const ext = getFileExtension(fileName);
    const extensionLabels: Record<string, string> = {
        py: 'Python',
        sh: 'Shell',
        txt: 'Text',
        text: 'Text',
        log: 'Log',
        yaml: 'YAML',
        yml: 'YAML',
        xml: 'XML',
        csv: 'CSV',
        tsv: 'TSV',
    };

    return extensionLabels[ext] || 'Text';
}

function getMonacoLanguage(fileName: string) {
    const ext = getFileExtension(fileName);
    return MONACO_LANGUAGES[ext] ?? 'plaintext';
}

function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSearchMatchRanges(text: string, query: string) {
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

function getSearchHighlightedHtml(text: string, ranges: Array<{ start: number; end: number }>, activeIndex: number) {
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

    if (/^readme(?:\.[^./]+)?$/i.test(basename)) return true;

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
    return lowerName.endsWith('.json') || lowerName.endsWith('.jsonld') || contentType.includes('application/json');
}

function tryFormatJson(content: string) {
    try {
        const parsed = JSON.parse(content);
        return JSON.stringify(parsed, null, 2);
    } catch {
        return null;
    }
}

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getHighlightedJsonHtml(value: string) {
    let html = escapeHtml(value);
    html = html.replace(/(&quot;.*?&quot;)(?=\s*:)/g, '<span class="json-key">$1</span>');
    html = html.replace(/:\s*(&quot;.*?&quot;)/g, ': <span class="json-string">$1</span>');
    html = html.replace(/:\s*(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g, ': <span class="json-number">$1</span>');
    html = html.replace(/:\s*(true|false)\b/g, ': <span class="json-boolean">$1</span>');
    html = html.replace(/:\s*(null)\b/g, ': <span class="json-null">$1</span>');
    return html;
}

function isProbablyBinary(bytes: Uint8Array, contentType: string) {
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

async function loadPreviewFromUrl(sourceUrl: string): Promise<LoadedPreview> {
    const response = await fetch(sourceUrl);
    if (!response.ok) {
        throw new Error(`Failed to load preview (${response.status})`);
    }

    const contentType = response.headers.get('content-type') || '';
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength && contentLength > MAX_PREVIEW_BYTES) {
        throw new Error(`Preview limited to files smaller than ${prettyBytes(MAX_PREVIEW_BYTES)}.`);
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > MAX_PREVIEW_BYTES) {
        throw new Error(`Preview limited to files smaller than ${prettyBytes(MAX_PREVIEW_BYTES)}.`);
    }

    const bytes = new Uint8Array(buffer);
    if (isProbablyBinary(bytes, contentType)) {
        throw new Error('This file looks binary and cannot be previewed as text.');
    }

    const decoder = new TextDecoder('utf-8', { fatal: false });
    return {
        content: decoder.decode(bytes),
        contentType,
        byteLength: buffer.byteLength,
    };
}

function JsonTreeNode({ label, value, depth = 0 }: { label?: string; value: JsonValue; depth?: number }) {
    const isArray = Array.isArray(value);
    const isObject = typeof value === 'object' && value !== null;

    if (!isObject) {
        let rendered = String(value);
        let color = 'text.primary';

        if (typeof value === 'string') {
            rendered = `"${value}"`;
            color = 'success.dark';
        } else if (typeof value === 'number') {
            color = 'warning.dark';
        } else if (typeof value === 'boolean') {
            color = 'secondary.main';
        } else if (value === null) {
            rendered = 'null';
            color = 'text.secondary';
        }

        return (
            <Box sx={{ pl: depth ? 2 : 0 }}>
                <Typography component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
                    {label ? `${label}: ` : ''}
                </Typography>
                <Typography component="span" sx={{ color }}>
                    {rendered}
                </Typography>
            </Box>
        );
    }

    const entries = isArray
        ? (value as JsonValue[]).map((item, index) => [String(index), item] as const)
        : Object.entries(value as { [key: string]: JsonValue });

    const summary = isArray ? `Array(${entries.length})` : `Object(${entries.length})`;

    return (
        <Box sx={{ pl: depth ? 2 : 0 }}>
            <details open={depth < 2}>
                <summary style={{ cursor: 'pointer' }}>
                    <Typography component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
                        {label ? `${label}: ` : ''}
                    </Typography>
                    <Typography component="span" sx={{ color: 'text.secondary' }}>
                        {summary}
                    </Typography>
                </summary>
                <Box sx={{ mt: 0.5 }}>
                    {entries.map(([childKey, childValue]) => (
                        <JsonTreeNode key={childKey} label={childKey} value={childValue} depth={depth + 1} />
                    ))}
                </Box>
            </details>
        </Box>
    );
}

function JsonTreeView({ value }: { value: JsonValue }) {
    return (
        <Box sx={{ fontFamily: 'Monaco, Menlo, Consolas, monospace', fontSize: 13, lineHeight: 1.6 }}>
            <JsonTreeNode value={value} />
        </Box>
    );
}

function TextPreviewDialog({ open, onClose, fileName, sourceUrl, onDownload }: TextPreviewDialogProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [content, setContent] = useState('');
    const [contentType, setContentType] = useState('');
    const [contentBytes, setContentBytes] = useState(0);
    const [previewKind, setPreviewKind] = useState<PreviewKind>('text');
    const [showMarkdownSource, setShowMarkdownSource] = useState(false);
    const [showJsonTree, setShowJsonTree] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeMatchIndex, setActiveMatchIndex] = useState(0);
    const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
    const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
    const decorationsRef = useRef<ReturnType<Parameters<OnMount>[0]['createDecorationsCollection']> | null>(null);
    const preContainerRef = useRef<HTMLPreElement | null>(null);

    useEffect(() => {
        let cancelled = false;
        setShowMarkdownSource(false);
        setShowJsonTree(true);

        if (!open || !sourceUrl) {
            setLoading(false);
            setError(null);
            setContent('');
            setContentType('');
            setContentBytes(0);
            setSearchQuery('');
            setActiveMatchIndex(0);
            return undefined;
        }

        const load = async () => {
            setLoading(true);
            setError(null);

            try {
                const preview = await loadPreviewFromUrl(sourceUrl);
                if (cancelled) return;

                const trimmed = preview.content.trim();
                const shouldTryJson =
                    isJsonFile(fileName, preview.contentType) ||
                    preview.contentType.includes('application/ld+json') ||
                    trimmed.startsWith('{') ||
                    trimmed.startsWith('[');

                setContentType(preview.contentType);
                setContentBytes(preview.byteLength);

                if (shouldTryJson) {
                    const formattedJson = tryFormatJson(preview.content);
                    if (formattedJson) {
                        setContent(formattedJson);
                        setPreviewKind('json');
                        return;
                    }
                }

                if (isMarkdownFile(fileName)) {
                    setContent(preview.content);
                    setPreviewKind('markdown');
                } else {
                    const ext = getFileExtension(fileName);
                    setContent(preview.content);
                    setPreviewKind(ext in MONACO_LANGUAGES ? 'code' : 'text');
                }
            } catch (loadError) {
                if (!cancelled) {
                    setError(loadError instanceof Error ? loadError.message : 'Unable to load preview.');
                    setContent('');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [fileName, open, sourceUrl]);

    const highlightedJsonHtml = useMemo(() => getHighlightedJsonHtml(content), [content]);
    const searchRanges = useMemo(() => getSearchMatchRanges(content, searchQuery), [content, searchQuery]);
    const searchMatchCount = searchRanges.length;
    const searchHighlightedHtml = useMemo(
        () => getSearchHighlightedHtml(content, searchRanges, activeMatchIndex),
        [content, searchRanges, activeMatchIndex]
    );
    const lineCount = useMemo(() => (content ? content.split('\n').length : 0), [content]);
    const languageLabel = useMemo(() => getLanguageLabel(fileName, previewKind), [fileName, previewKind]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(content);
            enqueueSnackbar('Copied preview text', { variant: 'success' });
        } catch {
            enqueueSnackbar('Unable to copy preview text', { variant: 'error' });
        }
    };

    const parsedJson = useMemo<JsonValue | null>(() => {
        if (previewKind !== 'json' || !content) return null;
        try {
            return JSON.parse(content) as JsonValue;
        } catch {
            return null;
        }
    }, [previewKind, content]);

    const showMarkdownRaw = previewKind === 'markdown' && showMarkdownSource;
    const showSearchBar =
        !!content && (previewKind !== 'markdown' || showMarkdownSource) && !(previewKind === 'json' && showJsonTree);
    const canHighlightPre = !!searchQuery.trim() && searchMatchCount > 0 && (previewKind === 'json' || showMarkdownRaw);

    // Reset active index when query or content changes
    useEffect(() => {
        setActiveMatchIndex(0);
    }, [searchQuery, content]);

    // Scroll pre-block matches into view
    useEffect(() => {
        if (!canHighlightPre) return;
        const el = preContainerRef.current?.querySelector<HTMLElement>(`[data-match-index="${activeMatchIndex}"]`);
        el?.scrollIntoView({ block: 'center', inline: 'nearest' });
    }, [activeMatchIndex, canHighlightPre]);

    // Apply Monaco decorations + scroll for text/code
    useEffect(() => {
        if (previewKind !== 'text' && previewKind !== 'code') return;
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco) return;
        if (!searchQuery.trim()) {
            decorationsRef.current?.clear();
            return;
        }
        const matches = editor.getModel()?.findMatches(searchQuery, false, false, false, null, false) ?? [];
        const newDecorations = matches.map((match: { range: unknown }, idx: number) => ({
            range: match.range,
            options: {
                inlineClassName: idx === activeMatchIndex ? 'search-match-active' : 'search-match',
            },
        }));
        decorationsRef.current?.clear();
        decorationsRef.current = editor.createDecorationsCollection(newDecorations);
        const activeMatch = matches[activeMatchIndex];
        if (activeMatch) {
            editor.revealPositionInCenter({
                lineNumber: activeMatch.range.startLineNumber,
                column: activeMatch.range.startColumn,
            });
        }
    }, [searchQuery, activeMatchIndex, previewKind, content]);

    const handleNextMatch = () => {
        if (!searchMatchCount) return;
        setActiveMatchIndex((c) => (c + 1) % searchMatchCount);
    };

    const handlePreviousMatch = () => {
        if (!searchMatchCount) return;
        setActiveMatchIndex((c) => (c - 1 + searchMatchCount) % searchMatchCount);
    };

    const handleEditorMount: OnMount = (editor, monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;
    };

    return (
        <>
            <GlobalStyles
                styles={{
                    '.search-match': {
                        backgroundColor: '#fff59d !important',
                        color: '#1f2937 !important',
                        borderRadius: '2px',
                    },
                    '.search-match-active': {
                        backgroundColor: '#f57c00 !important',
                        color: '#ffffff !important',
                        outline: '2px solid #1f2937',
                    },
                }}
            />
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="lg"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            width: '90vw',
                            height: '85vh',
                            maxWidth: '90vw',
                            maxHeight: '85vh',
                        },
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                    }}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" noWrap>
                            {fileName}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mt: 0.25 }}>
                            <Typography variant="caption" color="text.secondary">
                                Read-only text preview
                            </Typography>
                            <Box
                                component="span"
                                sx={{
                                    px: 0.75,
                                    py: 0.1,
                                    borderRadius: 1,
                                    bgcolor: 'grey.200',
                                    color: 'text.secondary',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    letterSpacing: 0.3,
                                    textTransform: 'uppercase',
                                }}
                            >
                                {languageLabel}
                            </Box>
                            {!!contentBytes && (
                                <Typography variant="caption" color="text.secondary">
                                    {prettyBytes(contentBytes)}
                                </Typography>
                            )}
                            {!!lineCount && (
                                <Typography variant="caption" color="text.secondary">
                                    {lineCount.toLocaleString()} lines
                                </Typography>
                            )}
                            {!!contentType && (
                                <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 240 }} noWrap>
                                    {contentType}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            flexWrap: 'wrap',
                            justifyContent: 'flex-end',
                        }}
                    >
                        {showSearchBar && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <TextField
                                    size="small"
                                    placeholder="Find"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search fontSize="small" sx={{ color: 'text.secondary' }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{ width: 180 }}
                                />
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ minWidth: 48, textAlign: 'center' }}
                                >
                                    {searchMatchCount ? `${activeMatchIndex + 1}/${searchMatchCount}` : '0/0'}
                                </Typography>
                                <IconButton
                                    size="small"
                                    onClick={handlePreviousMatch}
                                    disabled={!searchMatchCount}
                                    title="Previous match"
                                >
                                    <NavigateBefore fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    onClick={handleNextMatch}
                                    disabled={!searchMatchCount}
                                    title="Next match"
                                >
                                    <NavigateNext fontSize="small" />
                                </IconButton>
                            </Box>
                        )}
                        {previewKind === 'json' && parsedJson !== null && (
                            <Button size="small" variant="outlined" onClick={() => setShowJsonTree((prev) => !prev)}>
                                {showJsonTree ? 'View raw' : 'View tree'}
                            </Button>
                        )}
                        {previewKind === 'markdown' && (
                            <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setShowMarkdownSource((prev) => !prev)}
                            >
                                {showMarkdownSource ? 'View rendered' : 'View source'}
                            </Button>
                        )}
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ContentCopy />}
                            onClick={handleCopy}
                            disabled={!content}
                        >
                            Copy
                        </Button>
                        {onDownload && (
                            <Button size="small" variant="outlined" startIcon={<Download />} onClick={onDownload}>
                                Download
                            </Button>
                        )}
                        <IconButton onClick={onClose} aria-label="Close preview">
                            <Close />
                        </IconButton>
                    </Box>
                </DialogTitle>
                <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column' }}>
                    {loading ? (
                        <Box sx={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                            <CircularProgress size={24} />
                            <Typography variant="body2" color="text.secondary">
                                Loading preview...
                            </Typography>
                        </Box>
                    ) : error ? (
                        <Box sx={{ p: 2 }}>
                            <Alert severity="warning">{error}</Alert>
                        </Box>
                    ) : previewKind === 'text' || previewKind === 'code' ? (
                        <Box sx={{ flex: 1 }}>
                            <Editor
                                height="100%"
                                language={getMonacoLanguage(fileName)}
                                value={content}
                                onMount={handleEditorMount}
                                options={{
                                    readOnly: true,
                                    lineNumbers: 'on',
                                    minimap: { enabled: false },
                                    scrollBeyondLastLine: false,
                                    wordWrap: 'on',
                                    fontSize: 13,
                                    lineHeight: 20,
                                    renderLineHighlight: 'line',
                                    folding: previewKind === 'code',
                                    glyphMargin: false,
                                    contextmenu: false,
                                    automaticLayout: true,
                                }}
                            />
                        </Box>
                    ) : previewKind === 'json' ? (
                        showJsonTree && parsedJson !== null ? (
                            <Box sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: 'background.default' }}>
                                <JsonTreeView value={parsedJson} />
                            </Box>
                        ) : (
                            <Box
                                component="pre"
                                ref={preContainerRef}
                                sx={{
                                    m: 0,
                                    p: 2,
                                    flex: 1,
                                    minWidth: 0,
                                    overflowX: 'hidden',
                                    overflowY: 'auto',
                                    bgcolor: 'background.default',
                                    fontFamily: 'Monaco, Menlo, Consolas, monospace',
                                    fontSize: 13,
                                    lineHeight: 1.6,
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    overflowWrap: 'anywhere',
                                    '& .json-key': {
                                        color: 'primary.main',
                                        fontWeight: 600,
                                    },
                                    '& .json-string': {
                                        color: 'success.dark',
                                    },
                                    '& .json-number': {
                                        color: 'warning.dark',
                                    },
                                    '& .json-boolean': {
                                        color: 'secondary.main',
                                        fontWeight: 600,
                                    },
                                    '& .json-null': {
                                        color: 'text.secondary',
                                        fontStyle: 'italic',
                                    },
                                }}
                                dangerouslySetInnerHTML={{
                                    __html:
                                        canHighlightPre && previewKind === 'json'
                                            ? searchHighlightedHtml
                                            : highlightedJsonHtml,
                                }}
                            />
                        )
                    ) : showMarkdownRaw ? (
                        <Box
                            component="pre"
                            ref={preContainerRef}
                            sx={{
                                m: 0,
                                p: 2,
                                flex: 1,
                                minWidth: 0,
                                overflowX: 'hidden',
                                overflowY: 'auto',
                                bgcolor: 'background.default',
                                fontFamily: 'Monaco, Menlo, Consolas, monospace',
                                fontSize: 13,
                                lineHeight: 1.6,
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word',
                                overflowWrap: 'anywhere',
                            }}
                            dangerouslySetInnerHTML={canHighlightPre ? { __html: searchHighlightedHtml } : undefined}
                        >
                            {canHighlightPre ? undefined : content}
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                p: 3,
                                flex: 1,
                                overflow: 'auto',
                                bgcolor: 'background.default',
                                '& img': {
                                    maxWidth: '100%',
                                },
                                '& pre': {
                                    overflowX: 'auto',
                                    p: 2,
                                    borderRadius: 1,
                                    bgcolor: 'grey.100',
                                },
                                '& code': {
                                    fontFamily: 'Monaco, Menlo, Consolas, monospace',
                                    fontSize: 13,
                                },
                                '& table': {
                                    borderCollapse: 'collapse',
                                    width: '100%',
                                },
                                '& th, & td': {
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    p: 1,
                                    textAlign: 'left',
                                },
                            }}
                        >
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                        </Box>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

export default TextPreviewDialog;
