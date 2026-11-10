import { RefObject } from 'react';
import { Alert, Box, CircularProgress, DialogContent, GlobalStyles, Typography } from '@mui/material';
import Editor, { OnMount } from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import JsonTreeView, { JsonValue } from './JsonTreeView';
import { getMonacoLanguage, PreviewKind } from './TextPreviewDialog.helpers';

interface Props {
    compact?: boolean;
    loading: boolean;
    error: string | null;
    previewKind: PreviewKind;
    showJsonTree: boolean;
    parsedJson: JsonValue | null;
    content: string;
    fileName: string;
    lineNumbers: 'on' | 'off';
    handleEditorMount: OnMount;
    preContainerRef: RefObject<HTMLPreElement>;
    canHighlightPre: boolean;
    searchHighlightedHtml: string;
    highlightedJsonHtml: string;
    showMarkdownRaw: boolean;
}

export default function TextPreviewContent({
    compact = false,
    loading,
    error,
    previewKind,
    showJsonTree,
    parsedJson,
    content,
    fileName,
    lineNumbers,
    handleEditorMount,
    preContainerRef,
    canHighlightPre,
    searchHighlightedHtml,
    highlightedJsonHtml,
    showMarkdownRaw,
}: Props) {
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
            <DialogContent sx={{ p: 0, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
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
                    <Box sx={{ flex: 1, minWidth: 0, minHeight: 0 }}>
                        <Editor
                            height="100%"
                            language={getMonacoLanguage(fileName)}
                            value={content}
                            onMount={handleEditorMount}
                            options={{
                                readOnly: true,
                                lineNumbers,
                                minimap: { enabled: false },
                                scrollBeyondLastLine: false,
                                wordWrap: 'on',
                                fontSize: compact ? 11 : 13,
                                lineHeight: compact ? 16 : 20,
                                lineNumbersMinChars: compact ? 3 : 5,
                                lineDecorationsWidth: compact ? 4 : 10,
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
                            <JsonTreeView value={parsedJson} compact={compact} />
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
                                fontSize: compact ? 11 : 13,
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
                            fontSize: compact ? 11 : 13,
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
                                fontSize: compact ? 11 : 13,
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
        </>
    );
}
