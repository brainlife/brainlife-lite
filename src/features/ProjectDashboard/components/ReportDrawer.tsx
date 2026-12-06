import { Alert, Box, Button, Drawer, IconButton, LinearProgress, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

/** Large right-side drawer showing one report in a sandboxed iframe (scripts only, never same-origin). */
export default function ReportDrawer({
    open,
    title,
    url,
    loading,
    error,
    onClose,
    onOpenNewTab,
}: {
    open: boolean;
    title: string;
    /** ticket URL of the report; null until the ticket arrived */
    url: string | null;
    loading: boolean;
    error: string | null;
    onClose: () => void;
    onOpenNewTab: () => void;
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
                <Button size="small" startIcon={<OpenInNewIcon />} onClick={onOpenNewTab} disabled={loading}>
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
                {url && (
                    <iframe
                        title={title}
                        sandbox="allow-scripts"
                        referrerPolicy="no-referrer"
                        src={url}
                        style={{ width: '100%', height: '100%', border: 0 }}
                    />
                )}
            </Box>
        </Drawer>
    );
}
