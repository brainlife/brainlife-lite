// import { taskQueries } from '@/hooks/taskQueries';
// import useGetTaskById from '@/hooks/useGetTaskById';
// import { isValidatorService } from '@/utils/Task.helpers';
// import { useQuery } from '@tanstack/react-query';
// import { useSnackbar } from 'notistack';
import { IDataset } from '@/models/Dataset.model';
import DownloadDatasetsModal from '@/components/DatasetDownload/DownloadDatasetsModal';
import useDownloadAccess from '@/hooks/useDownloadAccess';
import { Button, ButtonOwnProps, Divider, ListSubheader, Menu, MenuItem, Tooltip } from '@mui/material';
import { DownloadIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { forwardRef, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

const DownloadDatasetButton = forwardRef(function DownloadOutputButton(
    {
        dataset,
        children,
        menuAnchorEl,
        onMenuClose,
        hideTrigger = false,
        ...buttonProps
    }: {
        dataset?: IDataset;
        menuAnchorEl?: HTMLElement | null;
        onMenuClose?: () => void;
        hideTrigger?: boolean;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [downloadIsOpen, setDownloadIsOpen] = useState(false);
    const { projectId } = useParams<{ projectId: string | undefined }>();
    const { canDownload, disabledReason } = useDownloadAccess(projectId);

    const datasetSize = useMemo(() => {
        if (!dataset?.size) return '';
        return `(${prettyBytes(dataset?.size || 0)})`;
    }, [dataset?.size]);

    const resolvedMenuAnchorEl = hideTrigger ? menuAnchorEl : anchorEl;
    const isOpen = Boolean(resolvedMenuAnchorEl);

    const handleClose = () => {
        setAnchorEl(null);
        onMenuClose?.();
    };

    return (
        <>
            <Menu
                open={isOpen}
                onClose={handleClose}
                anchorEl={resolvedMenuAnchorEl}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                sx={{ maxHeight: '450px' }}
            >
                <Tooltip title={disabledReason ?? ''}>
                    <span>
                        <MenuItem
                            sx={{ fontSize: '14px' }}
                            disabled={!canDownload || !dataset?._id}
                            onClick={() => {
                                setDownloadIsOpen(true);
                                handleClose();
                            }}
                        >
                            <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                            This Dataset {datasetSize}
                        </MenuItem>
                    </span>
                </Tooltip>
                <Divider />
                <ListSubheader>Provenance (history) Data</ListSubheader>
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    provenance.json
                </MenuItem>
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    reproduce.sh (experimental)
                </MenuItem>
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    App Code
                </MenuItem>
            </Menu>
            {downloadIsOpen && dataset?._id && (
                <DownloadDatasetsModal datasetIds={[dataset._id]} onClose={() => setDownloadIsOpen(false)} />
            )}
            {!hideTrigger && (
                <Button {...buttonProps} onClick={(event) => setAnchorEl(event.currentTarget)} ref={ref}>
                    {children}
                </Button>
            )}
        </>
    );
});

export default DownloadDatasetButton;
