import { Button, ListItemText, Menu, MenuItem } from '@mui/material';
import { ChevronDown, Plus } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';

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
    {
        label: 'Upload Data from ezBIDS',
        secondary: 'Currently unavailable',
        disabled: true,
    },
] as const;

function AddProjectDataButton() {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const open = Boolean(anchorEl);

    const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <>
            <Button
                size="small"
                variant="contained"
                disableElevation
                startIcon={<Plus size={14} />}
                endIcon={<ChevronDown size={14} />}
                onClick={handleOpen}
                aria-haspopup="menu"
                aria-expanded={open ? 'true' : undefined}
                sx={{
                    fontSize: '0.65rem',
                    py: 0.25,
                    px: 1,
                    minHeight: 0,
                    flexShrink: 0,
                    '& .MuiButton-startIcon': { mr: 0.5 },
                    '& .MuiButton-endIcon': { ml: 0.5 },
                }}
            >
                Add Project Data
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
                                primary: { sx: { fontSize: 12 } },
                                secondary: { sx: { fontSize: 11 } },
                            }}
                        />
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}

export default AddProjectDataButton;
