import Tabs from '@/components/Tabs';
import { Box, Button, IconButton, Menu, MenuItem } from '@mui/material';
import { ArrowLeft, ArrowRight, EllipsisVertical, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

function groupLabel(name?: string) {
    return name || 'Untitled group';
}

function PublicationSettingsGroupTabs({
    groups,
    selectedGroupIndex,
    onSelectGroup,
    onMoveGroup,
    onDeleteGroup,
    onAddGroup,
}: {
    groups: Array<{ name?: string }>;
    selectedGroupIndex: number;
    onSelectGroup: (groupIndex: number) => void;
    onMoveGroup: (groupIndex: number, delta: number) => void;
    onDeleteGroup: (groupIndex: number) => void;
    onAddGroup: () => void;
}) {
    const [actionsMenu, setActionsMenu] = useState<{ groupIndex: number; anchor: HTMLElement } | null>(null);

    return (
        <>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: groups.length > 0 ? 'minmax(0, 1fr) auto' : 'auto',
                    alignItems: 'center',
                    columnGap: 1,
                    width: '100%',
                    minWidth: 0,
                    contain: 'inline-size',
                }}
            >
                {groups.length > 0 && (
                    <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                        <Tabs
                            scrollable
                            value={selectedGroupIndex}
                            onChange={onSelectGroup}
                            tabs={groups.map((group, groupIndex) => {
                                const label = groupLabel(group.name);
                                return {
                                    value: groupIndex,
                                    label: (
                                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                                            <Box
                                                component="span"
                                                sx={{
                                                    display: 'inline-grid',
                                                    placeItems: 'center',
                                                    width: 20,
                                                    height: 20,
                                                    borderRadius: '5px',
                                                    bgcolor: 'surfaceMuted',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 800,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {groupIndex + 1}
                                            </Box>
                                            {label}
                                        </Box>
                                    ),
                                    actions: (
                                        <IconButton
                                            size="small"
                                            aria-label={`Actions for ${label}`}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                setActionsMenu({ groupIndex, anchor: event.currentTarget });
                                            }}
                                            sx={{ color: 'inherit', mr: 0.25 }}
                                        >
                                            <EllipsisVertical size={16} />
                                        </IconButton>
                                    ),
                                };
                            })}
                        />
                    </Box>
                )}
                <Box>
                    <Button
                        size="small"
                        variant="contained"
                        startIcon={<Plus size={16} />}
                        onClick={onAddGroup}
                        sx={{ minHeight: 32 }}
                    >
                        Add group
                    </Button>
                </Box>
            </Box>
            {actionsMenu && (
                <Menu anchorEl={actionsMenu.anchor} open onClose={() => setActionsMenu(null)}>
                    <MenuItem
                        disabled={actionsMenu.groupIndex === 0}
                        onClick={() => {
                            onMoveGroup(actionsMenu.groupIndex, -1);
                            setActionsMenu(null);
                        }}
                        sx={{ gap: 1 }}
                    >
                        <ArrowLeft size={16} />
                        Move left
                    </MenuItem>
                    <MenuItem
                        disabled={actionsMenu.groupIndex === groups.length - 1}
                        onClick={() => {
                            onMoveGroup(actionsMenu.groupIndex, 1);
                            setActionsMenu(null);
                        }}
                        sx={{ gap: 1 }}
                    >
                        <ArrowRight size={16} />
                        Move right
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            onDeleteGroup(actionsMenu.groupIndex);
                            setActionsMenu(null);
                        }}
                        sx={{ gap: 1 }}
                    >
                        <Trash2 size={16} />
                        Delete
                    </MenuItem>
                </Menu>
            )}
        </>
    );
}

export default PublicationSettingsGroupTabs;
