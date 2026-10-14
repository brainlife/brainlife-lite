import { taskFileQueries } from '@/hooks/taskFileQueries';
import { taskQueries } from '@/hooks/taskQueries';
import JupyterNotebookIframe from '@features/ProjectAnalyses/components/JupyterNotebookIframe';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Slide,
    Typography,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { forwardRef, useMemo } from 'react';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function JupyterNotebookModal({
    taskId,
    isOpen,
    onClose,
    onCloseAndDeactivateNotebook,
}: {
    taskId: string | undefined;
    isOpen: boolean;
    onClose: () => void;
    onCloseAndDeactivateNotebook: () => void;
}) {
    const { data, isLoading: getTaskIsLoading } = useQuery(taskQueries.detail(taskId));
    const { data: containerJSON, isLoading: containerJSONLoading } = useQuery(
        taskFileQueries.download(taskId, 'container.json')
    );

    const iframeURL = useMemo(() => {
        if (!containerJSON?.port) return undefined;
        return `https://brainlife.io/ipython/${containerJSON.port}/lab?token=${containerJSON.token}`;
    }, [containerJSON]);

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            fullScreen
            slots={{ transition: Transition }}
            slotProps={{
                paper: {
                    sx: { display: 'flex', flexDirection: 'column' },
                },
            }}
        >
            <DialogTitle
                sx={{
                    px: { xs: 2, md: 4 },
                    py: 1.5,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ lineHeight: 1.3 }}>
                        {data?.name}
                    </Typography>
                    {data?.desc && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {data.desc}
                        </Typography>
                    )}
                </Box>
                <IconButton onClick={onClose} color="error" aria-label="Close notebook" sx={{ mt: 0.25 }}>
                    <XIcon size={22} />
                </IconButton>
            </DialogTitle>
            <DialogContent sx={{ p: 2, flex: 1, display: 'flex', minHeight: 0 }}>
                <JupyterNotebookIframe
                    isLoading={getTaskIsLoading || containerJSONLoading || !iframeURL}
                    srcURL={iframeURL}
                />
            </DialogContent>
            <Divider />
            <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: 'surfaceMuted', justifyContent: 'flex-start' }}>
                <Button size="small" color="inherit" sx={{ color: 'text.secondary' }} onClick={onClose}>
                    Close
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    color="error"
                    disableElevation
                    onClick={onCloseAndDeactivateNotebook}
                >
                    Close and deactivate notebook
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default JupyterNotebookModal;
