import { Box, Button, DialogTitle, IconButton, InputAdornment, TextField, Tooltip, Typography } from '@mui/material';
import { Close, ContentCopy, Download, NavigateBefore, NavigateNext, Search } from '@mui/icons-material';
import prettyBytes from 'pretty-bytes';

interface Props {
    embedded: boolean;
    fileName: string;
    languageLabel: string;
    contentBytes: number;
    lineCount: number;
    contentType: string;
    showSearchBar: boolean;
    searchQuery: string;
    searchMatchCount: number;
    activeMatchIndex: number;
    canToggleJson: boolean;
    canToggleMarkdown: boolean;
    showJsonTree: boolean;
    showMarkdownSource: boolean;
    hasContent: boolean;
    onSearchChange: (value: string) => void;
    onPreviousMatch: () => void;
    onNextMatch: () => void;
    onToggleJson: () => void;
    onToggleMarkdown: () => void;
    onCopy: () => void;
    onDownload?: () => void;
    onClose: () => void;
}

export default function TextPreviewToolbar({
    embedded,
    fileName,
    languageLabel,
    contentBytes,
    lineCount,
    contentType,
    showSearchBar,
    searchQuery,
    searchMatchCount,
    activeMatchIndex,
    canToggleJson,
    canToggleMarkdown,
    showJsonTree,
    showMarkdownSource,
    hasContent,
    onSearchChange,
    onPreviousMatch,
    onNextMatch,
    onToggleJson,
    onToggleMarkdown,
    onCopy,
    onDownload,
    onClose,
}: Props) {
    return (
        <DialogTitle
            sx={{
                display: 'flex',
                alignItems: embedded ? 'stretch' : 'center',
                flexDirection: embedded ? 'column' : 'row',
                flexWrap: 'wrap',
                gap: 1,
                p: embedded ? 1 : 2,
                minWidth: 0,
                flexShrink: 0,
            }}
        >
            <Box sx={{ minWidth: 0, flex: embedded ? undefined : 1 }}>
                <Typography variant="subtitle1" sx={{ fontSize: embedded ? 12 : undefined }} title={fileName} noWrap>
                    {fileName}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mt: 0.25 }}>
                    {!embedded && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: embedded ? 10 : undefined }}
                        >
                            Read-only text preview
                        </Typography>
                    )}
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
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: embedded ? 10 : undefined }}
                        >
                            {prettyBytes(contentBytes)}
                        </Typography>
                    )}
                    {!!lineCount && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: embedded ? 10 : undefined }}
                        >
                            {lineCount.toLocaleString()} lines
                        </Typography>
                    )}
                    {!!contentType && !embedded && (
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
                    justifyContent: embedded ? 'flex-start' : 'flex-end',
                    minWidth: 0,
                    width: embedded ? '100%' : undefined,
                }}
            >
                {showSearchBar && (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            minWidth: 0,
                            flex: embedded ? '1 1 200px' : undefined,
                        }}
                    >
                        <TextField
                            size="small"
                            placeholder="Find"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            InputProps={{
                                sx: embedded ? { fontSize: 12, height: 30 } : undefined,
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search fontSize="small" sx={{ color: 'text.secondary' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ width: embedded ? undefined : 180, flex: embedded ? 1 : undefined, minWidth: 0 }}
                        />
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                                minWidth: 32,
                                flexShrink: 0,
                                textAlign: 'center',
                                fontSize: embedded ? 10 : undefined,
                            }}
                        >
                            {searchMatchCount ? `${activeMatchIndex + 1}/${searchMatchCount}` : '0/0'}
                        </Typography>
                        <IconButton
                            size="small"
                            onClick={onPreviousMatch}
                            disabled={!searchMatchCount}
                            title="Previous match"
                        >
                            <NavigateBefore fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={onNextMatch} disabled={!searchMatchCount} title="Next match">
                            <NavigateNext fontSize="small" />
                        </IconButton>
                    </Box>
                )}
                {canToggleJson && (
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: embedded ? 11 : undefined }}
                        onClick={onToggleJson}
                    >
                        {showJsonTree ? 'View raw' : 'View tree'}
                    </Button>
                )}
                {canToggleMarkdown && (
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: embedded ? 11 : undefined }}
                        onClick={onToggleMarkdown}
                    >
                        {showMarkdownSource ? 'View rendered' : 'View source'}
                    </Button>
                )}
                {embedded ? (
                    <>
                        <Tooltip title="Copy text">
                            <span>
                                <IconButton size="small" aria-label="Copy" onClick={onCopy} disabled={!hasContent}>
                                    <ContentCopy fontSize="small" />
                                </IconButton>
                            </span>
                        </Tooltip>
                        {onDownload && (
                            <Tooltip title="Download file">
                                <IconButton size="small" aria-label="Download" onClick={onDownload}>
                                    <Download fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                    </>
                ) : (
                    <>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ContentCopy />}
                            onClick={onCopy}
                            disabled={!hasContent}
                        >
                            Copy
                        </Button>
                        {onDownload && (
                            <Button size="small" variant="outlined" startIcon={<Download />} onClick={onDownload}>
                                Download
                            </Button>
                        )}
                    </>
                )}
                {!embedded && (
                    <IconButton onClick={onClose} aria-label="Close preview">
                        <Close />
                    </IconButton>
                )}
            </Box>
        </DialogTitle>
    );
}
