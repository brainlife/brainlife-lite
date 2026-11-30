import { FMAP_DATATYPE_ID, FMAP_SUBTYPES } from '../ProjectData.consts';
import { IFileUpload } from '../hooks/useUploadDataObject';
import { IUploadFile } from '../hooks/useUploadDataObject.helpers';
import { IDataType } from '@/models/App.model';
import { Alert, Box, Button, CircularProgress, LinearProgress, Stack, Typography } from '@mui/material';

function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
    return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function UploadDataFilesStep({
    datatype,
    files,
    fmapSubtypeIndex,
    onFmapSubtypeChange,
    uploads,
    isReadyForFiles,
    sidecarText,
    sidecarFileName,
    isSidecarValid,
    onPickFile,
    onClearFile,
    onPickSidecar,
    onClearSidecar,
}: {
    datatype: IDataType;
    files: IUploadFile[];
    fmapSubtypeIndex: number;
    onFmapSubtypeChange: (index: number) => void;
    uploads: Record<string, IFileUpload>;
    isReadyForFiles: boolean;
    sidecarText: string;
    sidecarFileName: string | undefined;
    isSidecarValid: boolean;
    onPickFile: (file: IUploadFile, localFile: File) => void;
    onClearFile: (fileId: string) => void;
    onPickSidecar: (localFile: File) => void;
    onClearSidecar: () => void;
}) {
    if (!isReadyForFiles) {
        return (
            <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 2 }}>
                <CircularProgress size={16} />
                <Typography variant="body2">Preparing for file upload…</Typography>
            </Stack>
        );
    }

    return (
        <Stack spacing={2}>
            {datatype._id === FMAP_DATATYPE_ID && (
                <Stack direction="row" spacing={1}>
                    {FMAP_SUBTYPES.map((subtype, index) => (
                        <Button
                            key={subtype.datatypeTag}
                            size="small"
                            variant={fmapSubtypeIndex === index ? 'contained' : 'outlined'}
                            onClick={() => onFmapSubtypeChange(index)}
                        >
                            {subtype.datatypeTag}
                        </Button>
                    ))}
                </Stack>
            )}
            {files.map((file) => {
                const isSidecar = file.id === 'sidecar';
                const upload = file.id ? uploads[file.id] : undefined;
                const pickedName = isSidecar ? sidecarFileName : upload?.fileName;
                return (
                    <Box key={file.id}>
                        <Typography variant="subtitle2">
                            {file.id}
                            {file.ext ? ` (${file.ext})` : ''}
                            {file.required ? ' *' : ''}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {file.desc}
                        </Typography>
                        {pickedName ? (
                            <Box>
                                <Typography variant="body2">
                                    {pickedName}
                                    {upload ? ` (${formatSize(upload.loaded)} / ${formatSize(upload.size)})` : ''}
                                    {isSidecar || upload?.uploaded ? ' ✓' : ''}
                                </Typography>
                                {upload && !upload.uploaded && (
                                    <LinearProgress variant="determinate" value={(upload.loaded / upload.size) * 100} />
                                )}
                                <Button
                                    size="small"
                                    onClick={() => (isSidecar ? onClearSidecar() : file.id && onClearFile(file.id))}
                                >
                                    {upload?.uploaded || isSidecar ? 'Remove' : 'Cancel'}
                                </Button>
                            </Box>
                        ) : (
                            <Box>
                                <Button component="label" size="small" variant="outlined">
                                    Choose file
                                    <input
                                        hidden
                                        type="file"
                                        accept={file.ext ? `.${file.ext}` : undefined}
                                        onChange={(event) => {
                                            const localFile = event.target.files?.[0];
                                            event.target.value = '';
                                            if (!localFile) return;
                                            if (isSidecar) onPickSidecar(localFile);
                                            else onPickFile(file, localFile);
                                        }}
                                    />
                                </Button>
                            </Box>
                        )}
                        {isSidecar && sidecarText && !isSidecarValid && (
                            <Alert severity="error" sx={{ mt: 1 }}>
                                Invalid JSON file
                            </Alert>
                        )}
                    </Box>
                );
            })}
        </Stack>
    );
}

export default UploadDataFilesStep;
