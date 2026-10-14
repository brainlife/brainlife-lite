import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import SaveIcon from '@mui/icons-material/Save';
import ShareIcon from '@mui/icons-material/Share';
import {
    Alert,
    Backdrop,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Drawer,
    Menu,
    MenuItem,
    Modal,
    Paper,
    Popover,
    Snackbar,
    SpeedDial,
    SpeedDialAction,
    SpeedDialIcon,
    TextField,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const drawerAnchors = ['left', 'right', 'top', 'bottom'] as const;
const snackAnchors = [
    { vertical: 'top', horizontal: 'left' },
    { vertical: 'top', horizontal: 'center' },
    { vertical: 'top', horizontal: 'right' },
    { vertical: 'bottom', horizontal: 'left' },
    { vertical: 'bottom', horizontal: 'center' },
    { vertical: 'bottom', horizontal: 'right' },
] as const;

function MuiPreviewOverlays() {
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
    const [dialog, setDialog] = useState<'standard' | 'fullScreen' | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [drawerAnchor, setDrawerAnchor] = useState<(typeof drawerAnchors)[number] | null>(null);
    const [backdropOpen, setBackdropOpen] = useState(false);
    const [snackAnchor, setSnackAnchor] = useState<(typeof snackAnchors)[number] | null>(null);
    const [alertSnackOpen, setAlertSnackOpen] = useState(false);

    return (
        <MuiPreviewSection id="overlays" title="Overlays">
            <MuiPreviewLabel>Menu, Popover, Dialog, Modal</MuiPreviewLabel>
            <MuiPreviewRow>
                <Button variant="outlined" onClick={(event) => setMenuAnchor(event.currentTarget)}>
                    Open menu
                </Button>
                <Button variant="outlined" onClick={(event) => setPopoverAnchor(event.currentTarget)}>
                    Open popover
                </Button>
                <Button variant="outlined" onClick={() => setDialog('standard')}>
                    Open dialog
                </Button>
                <Button variant="outlined" onClick={() => setDialog('fullScreen')}>
                    Full screen dialog
                </Button>
                <Button variant="outlined" onClick={() => setModalOpen(true)}>
                    Open modal
                </Button>
                <Button variant="outlined" onClick={() => setBackdropOpen(true)}>
                    Open backdrop
                </Button>
            </MuiPreviewRow>
            <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                <MenuItem onClick={() => setMenuAnchor(null)}>Profile</MenuItem>
                <MenuItem onClick={() => setMenuAnchor(null)}>Settings</MenuItem>
                <MenuItem disabled>Disabled</MenuItem>
                <MenuItem onClick={() => setMenuAnchor(null)}>
                    <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                    Delete
                </MenuItem>
            </Menu>
            <Popover
                open={Boolean(popoverAnchor)}
                anchorEl={popoverAnchor}
                onClose={() => setPopoverAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Typography sx={{ p: 2 }}>Popover content</Typography>
            </Popover>
            <Dialog
                open={dialog !== null}
                onClose={() => setDialog(null)}
                fullScreen={dialog === 'fullScreen'}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>{dialog === 'fullScreen' ? 'Full screen dialog' : 'Dialog'}</DialogTitle>
                <DialogContent>
                    <DialogContentText>Dialog body copy.</DialogContentText>
                    <TextField autoFocus margin="dense" label="Name" fullWidth defaultValue="Sample" />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialog(null)}>Cancel</Button>
                    <Button variant="contained" onClick={() => setDialog(null)}>
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>
            <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 320,
                    }}
                >
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Modal
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Unstyled positioning, paper surface.
                        </Typography>
                        <Button variant="contained" onClick={() => setModalOpen(false)}>
                            Close
                        </Button>
                    </Paper>
                </Box>
            </Modal>
            <Backdrop
                open={backdropOpen}
                onClick={() => setBackdropOpen(false)}
                sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
            >
                <CircularProgress color="inherit" />
            </Backdrop>

            <MuiPreviewLabel>Drawer</MuiPreviewLabel>
            <MuiPreviewRow>
                {drawerAnchors.map((anchor) => (
                    <Button key={anchor} variant="outlined" onClick={() => setDrawerAnchor(anchor)}>
                        {anchor}
                    </Button>
                ))}
            </MuiPreviewRow>
            <Drawer anchor={drawerAnchor ?? 'left'} open={drawerAnchor !== null} onClose={() => setDrawerAnchor(null)}>
                <Box
                    sx={{ width: drawerAnchor === 'top' || drawerAnchor === 'bottom' ? 'auto' : 260, p: 2 }}
                    role="presentation"
                >
                    <Typography gutterBottom>Drawer {drawerAnchor}</Typography>
                    <Button onClick={() => setDrawerAnchor(null)}>Close</Button>
                </Box>
            </Drawer>

            <MuiPreviewLabel>Snackbar</MuiPreviewLabel>
            <MuiPreviewRow>
                {snackAnchors.map((anchor) => (
                    <Button
                        key={`${anchor.vertical}-${anchor.horizontal}`}
                        size="small"
                        variant="outlined"
                        onClick={() => setSnackAnchor(anchor)}
                    >
                        {anchor.vertical} {anchor.horizontal}
                    </Button>
                ))}
                <Button size="small" variant="contained" onClick={() => setAlertSnackOpen(true)}>
                    Alert snackbar
                </Button>
            </MuiPreviewRow>
            <Snackbar
                open={snackAnchor !== null}
                autoHideDuration={3000}
                onClose={() => setSnackAnchor(null)}
                message="Snackbar message"
                anchorOrigin={snackAnchor ?? { vertical: 'bottom', horizontal: 'left' }}
                action={
                    <Button color="inherit" size="small" onClick={() => setSnackAnchor(null)}>
                        Close
                    </Button>
                }
            />
            <Snackbar open={alertSnackOpen} autoHideDuration={3000} onClose={() => setAlertSnackOpen(false)}>
                <Alert severity="success" variant="filled" onClose={() => setAlertSnackOpen(false)}>
                    Saved
                </Alert>
            </Snackbar>

            <MuiPreviewLabel>SpeedDial</MuiPreviewLabel>
            <Box sx={{ position: 'relative', height: 280, bgcolor: 'background.default', borderRadius: 2 }}>
                <SpeedDial
                    ariaLabel="Preview speed dial"
                    sx={{ position: 'absolute', bottom: 16, right: 16 }}
                    icon={<SpeedDialIcon />}
                >
                    <SpeedDialAction icon={<ContentCopyIcon />} slotProps={{ tooltip: { title: 'Copy' } }} />
                    <SpeedDialAction icon={<SaveIcon />} slotProps={{ tooltip: { title: 'Save' } }} />
                    <SpeedDialAction icon={<PrintIcon />} slotProps={{ tooltip: { title: 'Print' } }} />
                    <SpeedDialAction icon={<ShareIcon />} slotProps={{ tooltip: { title: 'Share' } }} />
                </SpeedDial>
            </Box>
        </MuiPreviewSection>
    );
}

export default MuiPreviewOverlays;
