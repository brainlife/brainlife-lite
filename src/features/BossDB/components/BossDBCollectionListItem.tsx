import { Button, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { ExternalLink } from 'lucide-react';

function BossDBCollectionListItem({ collectionId, name }: { collectionId: string; name?: string }) {
    const slug = collectionId.replace(/^bossdb:\/\//i, '');
    const pageUrl = `https://bossdb.org/project/${encodeURIComponent(slug)}`;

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
            <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.3 }}>
                {name || slug}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                {collectionId}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                <Tooltip title="Open this collection on BossDB">
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ExternalLink size={14} />}
                        href={pageUrl}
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

export default BossDBCollectionListItem;
