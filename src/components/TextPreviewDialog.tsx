import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Dialog } from '@mui/material';
import { OnMount } from '@monaco-editor/react';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { JsonValue } from './JsonTreeView';
import PreviewContent from './TextPreviewContent';
import TextPreviewToolbar from './TextPreviewToolbar';
import {
    MAX_PREVIEW_BYTES,
    PreviewKind,
    getHighlightedJsonHtml,
    getLanguageLabel,
    getSearchHighlightedHtml,
    getSearchMatchRanges,
    isProbablyBinary,
    prepareTextPreview,
} from './TextPreviewDialog.helpers';

export interface TextPreviewContent {
    content: string;
    contentType?: string;
    byteLength?: number;
}

interface TextPreviewDialogProps {
    open: boolean;
    onClose: () => void;
    fileName: string;
    sourceUrl: string | null;
    onDownload?: () => void;
    embedded?: boolean;
    preview?: TextPreviewContent;
    lineNumbers?: 'on' | 'off';
    allowJsonFormatting?: boolean;
}

interface LoadedPreview {
    content: string;
    contentType: string;
    byteLength: number;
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

function TextPreviewDialog({
    open,
    onClose,
    fileName,
    sourceUrl,
    onDownload,
    embedded = false,
    preview: suppliedPreview,
    lineNumbers = 'on',
    allowJsonFormatting = true,
}: TextPreviewDialogProps) {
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
    const suppliedContent = suppliedPreview?.content;
    const suppliedType = suppliedPreview?.contentType;
    const suppliedBytes = suppliedPreview?.byteLength;

    useEffect(() => {
        let cancelled = false;
        setShowMarkdownSource(false);
        setShowJsonTree(true);

        if (!open || (suppliedContent === undefined && !sourceUrl)) {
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
                const preview =
                    suppliedContent !== undefined
                        ? {
                              content: suppliedContent,
                              contentType: suppliedType ?? '',
                              byteLength: suppliedBytes ?? new TextEncoder().encode(suppliedContent).byteLength,
                          }
                        : await loadPreviewFromUrl(sourceUrl!);
                if (cancelled) return;

                const prepared = prepareTextPreview(
                    preview.content,
                    fileName,
                    preview.contentType,
                    allowJsonFormatting
                );
                setContentType(preview.contentType);
                setContentBytes(preview.byteLength);
                setContent(prepared.content);
                setPreviewKind(prepared.kind);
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
    }, [fileName, open, sourceUrl, suppliedContent, suppliedType, suppliedBytes, allowJsonFormatting]);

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

    const preview = (
        <>
            <TextPreviewToolbar
                embedded={embedded}
                fileName={fileName}
                languageLabel={languageLabel}
                contentBytes={contentBytes}
                lineCount={lineCount}
                contentType={contentType}
                showSearchBar={showSearchBar}
                searchQuery={searchQuery}
                searchMatchCount={searchMatchCount}
                activeMatchIndex={activeMatchIndex}
                canToggleJson={previewKind === 'json' && parsedJson !== null}
                canToggleMarkdown={previewKind === 'markdown'}
                showJsonTree={showJsonTree}
                showMarkdownSource={showMarkdownSource}
                hasContent={!!content}
                onSearchChange={setSearchQuery}
                onPreviousMatch={handlePreviousMatch}
                onNextMatch={handleNextMatch}
                onToggleJson={() => setShowJsonTree((prev) => !prev)}
                onToggleMarkdown={() => setShowMarkdownSource((prev) => !prev)}
                onCopy={handleCopy}
                onDownload={onDownload}
                onClose={onClose}
            />
            <PreviewContent
                compact={embedded}
                loading={loading}
                error={error}
                previewKind={previewKind}
                showJsonTree={showJsonTree}
                parsedJson={parsedJson}
                content={content}
                fileName={fileName}
                lineNumbers={lineNumbers}
                handleEditorMount={handleEditorMount}
                preContainerRef={preContainerRef}
                canHighlightPre={canHighlightPre}
                searchHighlightedHtml={searchHighlightedHtml}
                highlightedJsonHtml={highlightedJsonHtml}
                showMarkdownRaw={showMarkdownRaw}
            />
        </>
    );
    if (embedded)
        return (
            <Box sx={{ height: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {preview}
            </Box>
        );
    return (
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
            {preview}
        </Dialog>
    );
}

export default TextPreviewDialog;
