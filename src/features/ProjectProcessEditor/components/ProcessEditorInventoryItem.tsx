import { useAuth } from '@/app/AuthContext';
import AvatarBrainlife from '@/ui/AvatarBrainlife';
import DatasetModal from '@/composites/DatasetModal/DatasetModal';
import useModalState from '@/lib/useModalState';
import Datatype from '@/domains/datatype/Datatype';
import DataStatusIcon from '@/composites/DataStatusIcon';
import VisualizeDatatypeButton from '@/domains/datasetViewer/VisualizeDatatypeButton';
import { useSnackbar } from 'notistack';
import useDownloadTaskFiles from '@/domains/taskFile/useDownloadTaskFiles';
import useTaskStatusColor from '@/domains/task/useTaskStatusColor';
import { IApp } from '@/domains/app/App.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import {
    Box,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    Menu,
    MenuItem,
    Tooltip,
    Typography,
} from '@mui/material';
import { ChevronRight, Download, EllipsisVertical, Eye, ListIcon, Search } from 'lucide-react';
import { useState } from 'react';
import type { ProcessGraphAppNode, ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { lineClampSx } from '@/ui/sx.helpers';

function ProcessEditorInventoryAppItem({
    node,
    app,
    selected,
    onFocus,
}: {
    node: ProcessGraphAppNode;
    app?: IApp;
    selected: boolean;
    onFocus: () => void;
}) {
    const name = app?.name || node.service || 'App';
    const { muiPaletteColor } = useTaskStatusColor(node.status);

    return (
        <ListItem disablePadding>
            <ListItemButton
                selected={selected}
                onClick={onFocus}
                sx={{ py: 0.75, px: 1.5, alignItems: 'center', gap: 1 }}
            >
                <ListItemIcon sx={{ minWidth: 36 }}>
                    <AvatarBrainlife
                        {...app}
                        alt={name}
                        avatarProps={{ sx: { width: 24, height: 24 }, variant: 'rounded' }}
                    />
                </ListItemIcon>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography
                        sx={{
                            fontSize: 'body1.fontSize',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {name}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            display: 'block',
                            lineHeight: 'normal',
                            fontSize: 'caption.fontSize',
                            textTransform: 'capitalize',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            color: `${muiPaletteColor}.main`,
                        }}
                    >
                        {node.status}
                    </Typography>
                    {node.status_msg && (
                        <Typography
                            variant="caption"
                            sx={{
                                mt: '4px',
                                lineHeight: 'normal',
                                fontSize: 'caption.fontSize',
                                textOverflow: 'ellipsis',
                                color: 'text.secondary',
                                fontFamily: 'monospace',
                                ...lineClampSx(2),
                            }}
                        >
                            {node.status_msg}
                        </Typography>
                    )}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', alignSelf: 'center' }}>
                    <Tooltip title="Focus on canvas">
                        <IconButton
                            size="small"
                            aria-label="Focus on canvas"
                            onClick={(event) => {
                                event.stopPropagation();
                                onFocus();
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <Search size={14} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </ListItemButton>
        </ListItem>
    );
}

function ProcessEditorInventoryDataItem({
    node,
    selected,
    onFocus,
}: {
    node: ProcessGraphDataNode;
    selected: boolean;
    onFocus: () => void;
}) {
    const { auth, refreshJwt } = useAuth();
    const downloadTaskFiles = useDownloadTaskFiles(auth.jwt);
    const { enqueueSnackbar } = useSnackbar();
    const { isOpen, open, close } = useModalState();
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [vizMenuAnchor, setVizMenuAnchor] = useState<HTMLElement | null>(null);
    const [viewerInitialized, setViewerInitialized] = useState(false);

    const subjectSession = formatSubjectSession(node.subject, node.session);
    const hasDataset = !!node.datasetId;
    const canUseOutput = node.producerStatus === ETaskStatus.FINISHED && !!node.producerTaskId;

    const closeMenus = () => {
        setMenuAnchor(null);
        setVizMenuAnchor(null);
    };

    const handleOpenDataset = () => {
        closeMenus();
        if (!hasDataset) return;
        open();
    };

    const handleDownload = () => {
        closeMenus();
        if (downloadTaskFiles(node.producerTaskId, node.output)) {
            enqueueSnackbar({ message: 'Started download', variant: 'info' });
        }
    };

    return (
        <ListItem disablePadding>
            <ListItemButton
                selected={selected}
                onClick={onFocus}
                sx={{ py: 0.75, px: 1.5, alignItems: 'center', gap: 1, opacity: node.isArchived ? 1 : 0.4 }}
            >
                <ListItemIcon sx={{ minWidth: 36 }}>
                    <DataStatusIcon
                        datasetStatus={node.dataset?.status}
                        shouldValidate={node.shouldValidate}
                        shouldArchive={node.shouldArchive}
                        validateStatus={node.validatorStatus}
                        archiveStatus={node.archiveStatus}
                        runStatus={node.producerStatus}
                    />
                </ListItemIcon>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Datatype
                        name={node.datatype?.name || ''}
                        datatypeTags={node.datatypeTags}
                        useShortName
                        annotations={node.annotations}
                        size="sm"
                    />
                    <Typography
                        variant="caption"
                        sx={{ lineHeight: 'normal', color: node.isArchived ? 'black !important' : 'grey.700' }}
                    >
                        {subjectSession}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', alignSelf: 'center' }}>
                    <Tooltip title="Focus on canvas">
                        <IconButton
                            size="small"
                            aria-label="Focus on canvas"
                            onClick={(event) => {
                                event.stopPropagation();
                                onFocus();
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <Search size={14} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Actions">
                        <IconButton
                            size="small"
                            aria-label="Actions"
                            onClick={(event) => {
                                event.stopPropagation();
                                setMenuAnchor(event.currentTarget);
                            }}
                            sx={{ flexShrink: 0 }}
                        >
                            <EllipsisVertical size={14} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </ListItemButton>

            {menuAnchor && (
                <Menu
                    anchorEl={menuAnchor}
                    open
                    onClose={closeMenus}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem onClick={handleOpenDataset} disabled={!hasDataset}>
                        <ListIcon size={16} style={{ marginRight: 8 }} />
                        View Dataset
                    </MenuItem>
                    <MenuItem onClick={handleDownload} disabled={!canUseOutput}>
                        <Download size={16} style={{ marginRight: 8 }} />
                        Download
                    </MenuItem>
                    <MenuItem
                        onClick={(event) => {
                            setViewerInitialized(true);
                            setVizMenuAnchor(event.currentTarget);
                        }}
                        disabled={!canUseOutput}
                        sx={{ display: 'flex', alignItems: 'center' }}
                    >
                        <Eye size={16} style={{ marginRight: 8 }} />
                        Visualize
                        <ChevronRight size={14} style={{ marginLeft: 'auto' }} />
                    </MenuItem>
                </Menu>
            )}

            {viewerInitialized && (
                <VisualizeDatatypeButton
                    openInModal
                    hideTrigger
                    menuAnchorEl={vizMenuAnchor}
                    onMenuClose={() => {
                        setVizMenuAnchor(null);
                        setMenuAnchor(null);
                    }}
                    disabled={!canUseOutput}
                    runConfigs={{
                        task: { _id: node.producerTaskId },
                        output: node.output,
                    }}
                    dataset={node.dataset}
                />
            )}

            {hasDataset && (
                <DatasetModal
                    open={isOpen}
                    onClose={close}
                    datasetId={node.datasetId}
                    userId={auth.payload.sub?.toString()}
                    token={auth.jwt}
                    refreshJwt={refreshJwt}
                />
            )}
        </ListItem>
    );
}

export { ProcessEditorInventoryAppItem, ProcessEditorInventoryDataItem };
