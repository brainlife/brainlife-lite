import { IDataset } from '@/domains/dataset/Dataset.model';
import { Button, ButtonOwnProps, Divider, ListSubheader, Menu, MenuItem } from '@mui/material';
import { DownloadIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { forwardRef, useMemo, useState } from 'react';
import { getDatasetDownloadLinks } from './DownloadDatasetButton.helpers';

const DownloadDatasetButton = forwardRef(function DownloadOutputButton(
    {
        dataset,
        jwt,
        children,
        menuAnchorEl,
        onMenuClose,
        hideTrigger = false,
        ...buttonProps
    }: {
        dataset?: IDataset;
        /** Signed-in user's token; without it the dataset archive can't be downloaded. */
        jwt?: string;
        menuAnchorEl?: HTMLElement | null;
        onMenuClose?: () => void;
        hideTrigger?: boolean;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const downloadLinks = getDatasetDownloadLinks(dataset, jwt, import.meta.env.VITE_WAREHOUSE_API_URL);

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

    // Follow the link the way a plain <a> would. The archive, reproduce.sh and the App zip are sent as
    // attachments, so the page stays put. provenance.json is plain JSON, so it opens in a new tab.
    const handleLinkClick = (url: string | undefined, newTab = false) => {
        if (!url) return;
        const anchor = document.createElement('a');
        anchor.href = url;
        if (newTab) {
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
        }
        anchor.click();
        handleClose();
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
                <MenuItem
                    sx={{ fontSize: '14px' }}
                    disabled={!downloadLinks.dataset}
                    onClick={() => handleLinkClick(downloadLinks.dataset)}
                >
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    This Dataset {datasetSize}
                </MenuItem>
                {downloadLinks.provenance && [
                    <Divider key="divider" />,
                    <ListSubheader key="header">Provenance (history) Data</ListSubheader>,
                    <MenuItem
                        key="provenance"
                        sx={{ fontSize: '14px' }}
                        onClick={() => handleLinkClick(downloadLinks.provenance, true)}
                    >
                        <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                        provenance.json
                    </MenuItem>,
                    <MenuItem
                        key="reproduce"
                        sx={{ fontSize: '14px' }}
                        onClick={() => handleLinkClick(downloadLinks.reproduceScript)}
                    >
                        <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                        reproduce.sh (experimental)
                    </MenuItem>,
                ]}
                {downloadLinks.appCode && (
                    <MenuItem sx={{ fontSize: '14px' }} onClick={() => handleLinkClick(downloadLinks.appCode)}>
                        <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                        App Code
                    </MenuItem>
                )}
            </Menu>
            {!hideTrigger && (
                <Button {...buttonProps} onClick={(event) => setAnchorEl(event.currentTarget)} ref={ref}>
                    {children}
                </Button>
            )}
        </>
    );
});

export default DownloadDatasetButton;
