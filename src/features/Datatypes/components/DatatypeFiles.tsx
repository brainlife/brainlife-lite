import { IDataType } from '@/domains/datatype/Datatype.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { File, Folder } from 'lucide-react';

function DatatypeFiles({ datatype }: { datatype: IDataType }) {
    const files = [...(datatype.files ?? [])].sort((a, b) => Number(!!b.required) - Number(!!a.required));

    if (files.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No files or directories are defined.
            </Typography>
        );
    }

    return (
        <Stack spacing={1.5}>
            {files.map((file, index) => {
                const isDirectory = !!file.dirname && !file.filename;
                const label = file.filename || file.dirname || 'Unnamed';
                const Icon = isDirectory ? Folder : File;
                return (
                    <Box key={file._id || file.id || `${label}-${index}`}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Icon size={16} />
                            <Typography variant="body2" fontWeight={600} sx={{ minWidth: 0 }}>
                                {label}
                            </Typography>
                            <Chip
                                size="small"
                                color="primary"
                                variant={file.required ? 'filled' : 'outlined'}
                                label={file.required ? 'Required' : 'Optional'}
                            />
                            {file.id && (
                                <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto', flexShrink: 0 }}>
                                    {file.id}
                                </Typography>
                            )}
                        </Box>
                        {file.desc && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {file.desc}
                            </Typography>
                        )}
                    </Box>
                );
            })}
        </Stack>
    );
}

export default DatatypeFiles;
