import { IDataset } from '@/domains/dataset/Dataset.model';
import { sleekScrollbarSx } from '@/ui/sx.helpers';
import { Box, Button, Collapse, List, ListItem, ListItemButton, TextField, Typography } from '@mui/material';
import { Plus } from 'lucide-react';
import { DatasetSidebarItem } from './DatasetViewerSidebar.helpers';

interface DatasetViewerSidebarAddDatasetProps {
    availableItems: DatasetSidebarItem[];
    isOpen: boolean;
    maxSelectionReached: boolean;
    datasetSearch: string;
    onOpenToggle: () => void;
    onSearchChange: (value: string) => void;
    onDatasetAdd: (dataset: IDataset) => void;
}

export default function DatasetViewerSidebarAddDataset({
    availableItems,
    isOpen,
    maxSelectionReached,
    datasetSearch,
    onOpenToggle,
    onSearchChange,
    onDatasetAdd,
}: DatasetViewerSidebarAddDatasetProps) {
    return (
        <>
            <Button
                fullWidth
                size="small"
                variant="outlined"
                startIcon={<Plus size={15} />}
                disabled={maxSelectionReached || availableItems.length === 0}
                onClick={onOpenToggle}
                sx={{ mt: 0.5 }}
            >
                Add dataset
            </Button>
            <Collapse
                in={isOpen && !maxSelectionReached}
                unmountOnExit
                sx={{
                    flexGrow: 1,
                    minHeight: 0,
                    '& .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner': { height: '100%' },
                }}
            >
                <Box sx={{ pt: 1, height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <TextField
                        fullWidth
                        size="small"
                        value={datasetSearch}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Search subject or session"
                        inputProps={{ 'aria-label': 'Search datasets by subject or session' }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ px: 0.5, py: 0.75 }}>
                        {availableItems.length} available
                    </Typography>
                    <List
                        dense
                        sx={{
                            ...sleekScrollbarSx,
                            flexGrow: 1,
                            minHeight: 120,
                            overflowY: 'scroll',
                            scrollbarGutter: 'stable',
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                            py: 0.5,
                            bgcolor: 'background.default',
                        }}
                    >
                        {availableItems.map((item) => (
                            <ListItem key={item.id} disablePadding>
                                <ListItemButton onClick={() => onDatasetAdd(item.dataset)} sx={{ borderRadius: 1 }}>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography variant="body2" noWrap title={item.label}>
                                            {item.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                                            {item.tagsLabel}
                                        </Typography>
                                    </Box>
                                </ListItemButton>
                            </ListItem>
                        ))}
                        {availableItems.length === 0 && (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ px: 1, py: 1, display: 'block' }}
                            >
                                No matching datasets
                            </Typography>
                        )}
                    </List>
                </Box>
            </Collapse>
        </>
    );
}
