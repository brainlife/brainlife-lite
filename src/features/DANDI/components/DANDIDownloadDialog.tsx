import BaseModal from '@/components/Layout/BaseModal';
import { Alert, Box, Button, Link, List, ListItem, Tab, Tabs, Typography } from '@mui/material';
import { Download } from 'lucide-react';
import { IDandiset } from '@/domains/dandi/Dandi.model';
import prettyBytes from 'pretty-bytes';
import { useState } from 'react';

function CodeBlock({ children }: { children: string }) {
    return (
        <Box
            component="pre"
            sx={{
                m: 0,
                p: 2,
                bgcolor: 'surfaceMuted',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'auto',
                fontFamily: 'monospace',
                fontSize: '0.8rem',
                whiteSpace: 'pre-wrap',
            }}
        >
            {children}
        </Box>
    );
}

function DANDIDownloadDialog({
    open,
    onClose,
    identifier,
    dandiset,
}: {
    open: boolean;
    onClose: () => void;
    identifier: string;
    dandiset?: IDandiset | null;
}) {
    const [tab, setTab] = useState(0);
    const published = dandiset?.most_recent_published_version;

    return (
        <BaseModal
            open={open}
            onClose={onClose}
            maxWidth="md"
            title={
                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Download size={18} />
                    Download DANDI Dataset {identifier}
                </Box>
            }
            description="Instructions for downloading this dataset using the DANDI client"
            body={
                <>
                    <Alert severity="info" sx={{ mb: 2 }}>
                        To download this dataset, you will need the DANDI Python client installed on your system.
                    </Alert>
                    <Tabs
                        value={tab}
                        onChange={(_, value) => setTab(value)}
                        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
                    >
                        <Tab label="Command Line" sx={{ textTransform: 'none' }} />
                        <Tab label="Python API" sx={{ textTransform: 'none' }} />
                        <Tab label="Installation" sx={{ textTransform: 'none' }} />
                    </Tabs>

                    {tab === 0 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Typography variant="subtitle2">Quick download command</Typography>
                            <CodeBlock>{`dandi download DANDI:${identifier}`}</CodeBlock>
                            <Typography variant="body2" color="text.secondary">
                                This downloads the latest published version to your current directory.
                            </Typography>
                            {published && (
                                <>
                                    <Typography variant="subtitle2">Published version ({published.version})</Typography>
                                    <CodeBlock>{`dandi download DANDI:${identifier}/${published.version}`}</CodeBlock>
                                </>
                            )}
                            {dandiset?.draft_version && (
                                <>
                                    <Typography variant="subtitle2">Draft version</Typography>
                                    <CodeBlock>{`dandi download DANDI:${identifier}/draft`}</CodeBlock>
                                </>
                            )}
                        </Box>
                    )}

                    {tab === 1 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Typography variant="subtitle2">Python script example</Typography>
                            <CodeBlock>{`from dandi.dandiapi import DandiAPIClient

client = DandiAPIClient()
dandiset = client.get_dandiset("${identifier}", "draft")
dandiset.download("./")

published_dandiset = client.get_dandiset("${identifier}", "${published?.version || 'published'}")
published_dandiset.download("./published_data")`}</CodeBlock>
                            <Typography variant="subtitle2">Iterate through assets</Typography>
                            <CodeBlock>{`from dandi.dandiapi import DandiAPIClient

client = DandiAPIClient()
dandiset = client.get_dandiset("${identifier}", "draft")

for asset in dandiset.get_assets():
    print(f"Asset: {asset.path}")
    print(f"Size: {asset.size} bytes")
    asset.download("./downloads/")`}</CodeBlock>
                        </Box>
                    )}

                    {tab === 2 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Typography variant="subtitle2">Install DANDI client</Typography>
                            <CodeBlock>pip install dandi</CodeBlock>
                            <Typography variant="subtitle2">Verify installation</Typography>
                            <CodeBlock>dandi --version</CodeBlock>
                            <Typography variant="subtitle2">System requirements</Typography>
                            <List dense>
                                <ListItem sx={{ display: 'list-item', listStyleType: 'disc', ml: 2, py: 0 }}>
                                    Python 3.10 or higher
                                </ListItem>
                                <ListItem sx={{ display: 'list-item', listStyleType: 'disc', ml: 2, py: 0 }}>
                                    Stable internet connection for downloads
                                </ListItem>
                                <ListItem sx={{ display: 'list-item', listStyleType: 'disc', ml: 2, py: 0 }}>
                                    Sufficient disk space for the dataset
                                </ListItem>
                                {published && (
                                    <ListItem sx={{ display: 'list-item', listStyleType: 'disc', ml: 2, py: 0 }}>
                                        This dataset size: {prettyBytes(published.size ?? 0)}
                                    </ListItem>
                                )}
                            </List>
                            <Typography variant="subtitle2">Additional resources</Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Link
                                    href="https://dandi.readthedocs.io/"
                                    target="_blank"
                                    rel="noreferrer"
                                    variant="body2"
                                >
                                    Full DANDI Client Documentation
                                </Link>
                                <Link
                                    href="https://docs.dandiarchive.org/user-guide-using/accessing-data/downloading/"
                                    target="_blank"
                                    rel="noreferrer"
                                    variant="body2"
                                >
                                    DANDI Archive Download Guide
                                </Link>
                                <Link
                                    href={`https://dandiarchive.org/dandiset/${identifier}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    variant="body2"
                                >
                                    View Dataset on DANDI Archive
                                </Link>
                            </Box>
                        </Box>
                    )}
                </>
            }
            actions={<Button onClick={onClose}>Close</Button>}
        />
    );
}

export default DANDIDownloadDialog;
