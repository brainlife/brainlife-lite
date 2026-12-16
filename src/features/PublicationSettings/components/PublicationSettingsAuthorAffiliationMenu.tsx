import { Checkbox, ListItemText, ListSubheader, Menu, MenuItem } from '@mui/material';

interface PublicationSettingsAuthorAffiliationMenuProps {
    anchorEl: HTMLElement | null;
    open: boolean;
    affiliations: string[];
    selectedAffiliations: number[];
    onClose: () => void;
    onAffiliationToggle: (affiliationIndex: number) => void;
}

function PublicationSettingsAuthorAffiliationMenu({
    anchorEl,
    open,
    affiliations,
    selectedAffiliations,
    onClose,
    onAffiliationToggle,
}: PublicationSettingsAuthorAffiliationMenuProps) {
    return (
        <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={onClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            slotProps={{
                paper: {
                    sx: {
                        width: 'min(420px, calc(100vw - 24px))',
                        maxHeight: 320,
                        mt: 0.5,
                        border: 1,
                        borderColor: 'divider',
                        '&.MuiPaper-rounded': { borderRadius: 2 },
                    },
                },
                list: { sx: { py: 0.5 } },
            }}
        >
            <ListSubheader
                disableSticky
                sx={{
                    bgcolor: 'transparent',
                    lineHeight: '32px',
                    fontSize: '0.75rem',
                    color: 'text.secondary',
                }}
            >
                Select affiliations
            </ListSubheader>
            {affiliations.map((affiliation, affiliationIndex) => {
                const affiliationLabel = affiliation.trim() || `Affiliation ${affiliationIndex + 1}`;
                const isSelected = selectedAffiliations.includes(affiliationIndex);
                return (
                    <MenuItem
                        key={affiliationIndex}
                        role="menuitemcheckbox"
                        aria-checked={isSelected}
                        selected={isSelected}
                        onClick={() => onAffiliationToggle(affiliationIndex)}
                        sx={{ gap: 1, py: 0.75, alignItems: 'center' }}
                    >
                        <Checkbox
                            size="small"
                            color="primary"
                            checked={isSelected}
                            tabIndex={-1}
                            disableRipple
                            sx={{ p: 0.5 }}
                        />
                        <ListItemText
                            primary={affiliationLabel}
                            sx={{ my: 0 }}
                            slotProps={{
                                primary: {
                                    variant: 'body2',
                                    noWrap: true,
                                    title: affiliationLabel,
                                },
                            }}
                        />
                    </MenuItem>
                );
            })}
        </Menu>
    );
}

export default PublicationSettingsAuthorAffiliationMenu;
