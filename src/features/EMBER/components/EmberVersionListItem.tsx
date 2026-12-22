import { IDandiVersion } from '@/domains/dandi/Dandi.model';
import { Box, Button, Chip, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { ExternalLink } from 'lucide-react';
import prettyBytes from 'pretty-bytes';

function EmberVersionListItem({
    version,
    identifier,
    isLatestPublished,
}: {
    version: IDandiVersion;
    identifier: string;
    isLatestPublished?: boolean;
}) {
    const emberPageUrl = `https://dandi.emberarchive.org/dandiset/${identifier}/${version.version}`;
    const emberFilesUrl = `${emberPageUrl}/files`;
    const isDraft = version.version === 'draft';
    const statusLabel = isDraft ? 'Draft' : version.status;
    let statusColor: 'warning' | 'success' | 'default' = 'default';
    if (isDraft) statusColor = 'warning';
    else if (version.status.toLocaleLowerCase() === 'valid') statusColor = 'success';

    return (
        <Paper
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
                p: 1.5,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.3 }}>
                    {isDraft ? 'Draft' : `v${version.version}`}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 0.5 }}>
                    {isLatestPublished && (
                        <Chip size="small" label="Latest" color="info" sx={{ height: 22, fontSize: '0.6875rem' }} />
                    )}
                    <Chip
                        size="small"
                        label={statusLabel}
                        color={statusColor}
                        variant="outlined"
                        sx={{ height: 22, fontSize: '0.6875rem' }}
                    />
                </Box>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                {version.asset_count.toLocaleString()} files
                {version.size != null ? ` · ${prettyBytes(version.size)}` : ''}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Modified {new Date(version.modified).toLocaleDateString()}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                <Tooltip title="Open files in EMBER">
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ExternalLink size={14} />}
                        href={emberFilesUrl}
                        target="_blank"
                        rel="noreferrer"
                        sx={{ flex: 1, minWidth: 0 }}
                    >
                        Files
                    </Button>
                </Tooltip>
                <Tooltip title="Open overview page in EMBER">
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ExternalLink size={14} />}
                        href={emberPageUrl}
                        target="_blank"
                        rel="noreferrer"
                        sx={{ flex: 1, minWidth: 0 }}
                    >
                        Page
                    </Button>
                </Tooltip>
            </Stack>
        </Paper>
    );
}

export default EmberVersionListItem;
