import { Button, ListItemText, Menu, MenuItem } from '@mui/material';
import { ChevronDown, Plus } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ezbidsApiUrl } from '@/domains/ezbids/ezbidsQueries';
import EzbidsImportDialog from './EzbidsImportDialog';

const menuItems = [
    {
        label: 'Copy Data from Public Datasets',
        secondary: 'BossDB, DANDI, and OpenNeuro',
        to: '/public-datasets',
    },
    {
        label: 'Copy Data From another Project',
        secondary: 'Search for a project and copy the data over',
        to: '/projects?scope=public',
    },
    {
        label: 'Upload Data From local Files',
        secondary: 'Currently unavailable',
        disabled: true,
    },
] as const;

function AddProjectDataButton() {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [ezbidsImportOpen, setEzbidsImportOpen] = useState(false);
    const hasEzbids = !!ezbidsApiUrl();
    const open = Boolean(anchorEl);

    const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleEzbidsClick = () => {
        setAnchorEl(null);
        setEzbidsImportOpen(true);
    };

    return (
        <>
            <Button
                variant="contained"
                size="large"
                startIcon={<Plus size={14} />}
                endIcon={<ChevronDown size={14} />}
                onClick={handleOpen}
                aria-haspopup="menu"
                aria-expanded={open ? 'true' : undefined}
                sx={{
                    fontSize: '0.8rem',
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    minHeight: 0,
                    flexShrink: 0,
                    '& .MuiButton-startIcon': { mr: 0.5 },
                    '& .MuiButton-endIcon': { ml: 0.5 },
                }}
            >
                Project Data
            </Button>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    list: {
                        sx: {
                            py: 0.5,
                            '& .MuiMenuItem-root': {
                                alignItems: 'flex-start',
                                py: 0.75,
                            },
                        },
                    },
                }}
            >
                {menuItems.map((item) => (
                    <MenuItem
                        key={item.label}
                        {...('to' in item
                            ? { component: Link, to: item.to, onClick: handleClose }
                            : { disabled: true })}
                    >
                        <ListItemText
                            primary={item.label}
                            secondary={item.secondary}
                            slotProps={{
                                primary: { variant: 'data' },
                                secondary: { variant: 'caption' },
                            }}
                        />
                    </MenuItem>
                ))}
                <MenuItem disabled={!hasEzbids} onClick={handleEzbidsClick}>
                    <ListItemText
                        primary="Upload Data from ezBIDS"
                        secondary={hasEzbids ? 'Import a dataset converted in ezBIDS' : 'Currently unavailable'}
                        slotProps={{
                            primary: { variant: 'data' },
                            secondary: { variant: 'caption' },
                        }}
                    />
                </MenuItem>
            </Menu>
            {hasEzbids && <EzbidsImportDialog open={ezbidsImportOpen} onClose={() => setEzbidsImportOpen(false)} />}
        </>
    );
}

export default AddProjectDataButton;
