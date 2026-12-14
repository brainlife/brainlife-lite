import { useState } from 'react';
import { Alert, Box, MenuItem, TextField } from '@mui/material';
import TextPreviewDialog from '@/ui/TextPreviewDialog';
import type { JsonViewerFile } from '@/domains/datatype/jsonViewer';

export default function JsonDatatypeViewer({ files }: { files: JsonViewerFile[] }) {
    const [selectedName, setSelectedName] = useState('');
    const selected = files.find((file) => file.name === selectedName) || files[0];
    if (!selected) return <Alert severity="info">No JSON files are available for this output.</Alert>;
    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {files.length > 1 && (
                <TextField
                    select
                    label="JSON file"
                    size="small"
                    value={selected.name}
                    onChange={(event) => setSelectedName(event.target.value)}
                    sx={{ m: 2 }}
                >
                    {files.map((file) => (
                        <MenuItem key={file.name} value={file.name}>
                            {file.name}
                        </MenuItem>
                    ))}
                </TextField>
            )}
            <Box sx={{ flex: 1, minHeight: 0 }}>
                <TextPreviewDialog
                    key={selected.url}
                    embedded
                    open
                    onClose={() => {}}
                    fileName={selected.name}
                    sourceUrl={selected.url}
                />
            </Box>
        </Box>
    );
}
