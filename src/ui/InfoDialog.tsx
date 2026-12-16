import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';

export default function InfoDialog({
    open,
    onClose,
    title,
    titleId,
    paragraphs,
    closeLabel,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    titleId: string;
    paragraphs: string[];
    closeLabel: string;
}) {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby={titleId}>
            <DialogTitle id={titleId}>{title}</DialogTitle>
            <DialogContent>
                <Stack spacing={1.5}>
                    {paragraphs.map((paragraph) => (
                        <Typography key={paragraph} variant="body2">
                            {paragraph}
                        </Typography>
                    ))}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{closeLabel}</Button>
            </DialogActions>
        </Dialog>
    );
}
