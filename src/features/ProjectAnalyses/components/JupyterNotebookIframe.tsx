import { Alert, Box, CircularProgress, Typography } from '@mui/material';

function JupyterNotebookIframe({
    srcURL,
    isLoading,
    isError,
}: {
    srcURL?: string;
    isLoading?: boolean;
    isError?: boolean;
}) {
    if (isError) {
        return <Alert severity="error">There was an error loading this notebook.</Alert>;
    }

    return (
        <Box sx={{ position: 'relative', width: '100%', height: '100%', minHeight: 320 }}>
            {(isLoading || !srcURL) && (
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        zIndex: 1,
                    }}
                >
                    <CircularProgress size={48} />
                    <Typography variant="body2" color="text.secondary">
                        Loading Jupyter notebook. Please wait a moment...
                    </Typography>
                </Box>
            )}
            {srcURL && (
                <Box
                    component="iframe"
                    src={srcURL}
                    title="Jupyter notebook"
                    sx={{
                        width: '100%',
                        height: '100%',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        position: 'relative',
                        zIndex: 2,
                    }}
                />
            )}
        </Box>
    );
}

export default JupyterNotebookIframe;
