import { useEffect, useMemo, useState } from 'react';
import { Box, Dialog } from '@mui/material';
import { useSnackbar } from 'notistack';
import { JsonValue } from './JsonTreeView';
import PreviewContent from './TextPreviewContent';
import TextPreviewToolbar from './TextPreviewToolbar';
import { getHighlightedJsonHtml, getLanguageLabel } from './TextPreviewDialog.helpers';
import { useTextPreviewLoader, type TextPreviewContent } from './useTextPreviewLoader';
import { useTextPreviewSearch } from './useTextPreviewSearch';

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
    const [showMarkdownSource, setShowMarkdownSource] = useState(false);
    const [showJsonTree, setShowJsonTree] = useState(true);
    const { loading, error, content, contentType, contentBytes, previewKind, hasSource } = useTextPreviewLoader({
        open,
        fileName,
        sourceUrl,
        preview: suppliedPreview,
        allowJsonFormatting,
    });
    const showMarkdownRaw = previewKind === 'markdown' && showMarkdownSource;
    const {
        searchQuery,
        handleSearchQueryChange,
        activeMatchIndex,
        searchMatchCount,
        searchHighlightedHtml,
        canHighlightPre,
        preContainerRef,
        handleNextMatch,
        handlePreviousMatch,
        handleEditorMount,
    } = useTextPreviewSearch({ content, previewKind, showMarkdownRaw, hasSource });
    const suppliedContent = suppliedPreview?.content;
    const suppliedType = suppliedPreview?.contentType;
    const suppliedBytes = suppliedPreview?.byteLength;

    useEffect(() => {
        setShowMarkdownSource(false);
        setShowJsonTree(true);
    }, [fileName, open, sourceUrl, suppliedContent, suppliedType, suppliedBytes, allowJsonFormatting]);

    const highlightedJsonHtml = useMemo(() => getHighlightedJsonHtml(content), [content]);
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

    const showSearchBar =
        !!content && (previewKind !== 'markdown' || showMarkdownSource) && !(previewKind === 'json' && showJsonTree);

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
                onSearchChange={handleSearchQueryChange}
                onPreviousMatch={handlePreviousMatch}
                onNextMatch={handleNextMatch}
                onToggleJson={() => setShowJsonTree((prev) => !prev)}
                onToggleMarkdown={() => setShowMarkdownSource((prev) => !prev)}
                onCopy={() => void handleCopy()}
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
