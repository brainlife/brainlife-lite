import { Alert, Box, Button, Drawer, IconButton, LinearProgress, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

/** Large right-side drawer showing one report in a sandboxed iframe (scripts only, never same-origin). */
export default function ReportDrawer({
    open,
    title,
    frameUrl,
    linkUrl,
    loading,
    error,
    onClose,
}: {
    open: boolean;
    title: string;
    /** ticket URL of the iframe; null until the ticket arrived */
    frameUrl: string | null;
    /** current ticket URL for the new-tab link; null until the ticket arrived */
    linkUrl: string | null;
    loading: boolean;
    error: string | null;
    onClose: () => void;
}) {
    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: { width: { xs: '100%', md: '70vw' }, maxWidth: '100%' },
                    role: 'dialog',
                    'aria-modal': true,
                    'aria-labelledby': 'report-drawer-title',
                },
            }}
        >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', p: 1.5 }}>
                <Typography id="report-drawer-title" variant="h6" sx={{ flex: 1, minWidth: 0 }} noWrap>
                    {title}
                </Typography>
                <Button
                    component="a"
                    size="small"
                    startIcon={<OpenInNewIcon />}
                    href={linkUrl ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    disabled={!linkUrl}
                >
                    Open in new tab
                </Button>
                <IconButton aria-label="Close report" onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            </Stack>
            {loading && <LinearProgress />}
            {error && (
                <Alert severity="error" sx={{ m: 1.5 }}>
                    {error}
                </Alert>
            )}
            <Box sx={{ flex: 1, minHeight: 0 }}>
                {frameUrl && (
                    <iframe
                        title={title}
                        sandbox="allow-scripts"
                        referrerPolicy="no-referrer"
                        src={frameUrl}
                        style={{ width: '100%', height: '100%', border: 0 }}
                    />
                )}
            </Box>
        </Drawer>
    );
}
