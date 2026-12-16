import { Box, InputAdornment, Paper, TextField } from '@mui/material';
import { Filter, Search } from 'lucide-react';

interface S3FilterBarProps {
    nameFilter: string;
    typeFilter: string;
    isDownloadPending: boolean;
    onNameFilterChange: (value: string) => void;
    onTypeFilterChange: (value: string) => void;
}

function S3FilterBar({
    nameFilter,
    typeFilter,
    isDownloadPending,
    onNameFilterChange,
    onTypeFilterChange,
}: S3FilterBarProps) {
    return (
        <Paper sx={{ mb: 2, p: 2 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                    label="Filter by name"
                    placeholder="Search files and folders..."
                    value={nameFilter}
                    onChange={(e) => onNameFilterChange(e.target.value)}
                    size="small"
                    fullWidth
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
                {isDownloadPending && <>pending!</>}
                <TextField
                    label="Filter by extension"
                    placeholder="e.g. dcm, png, txt..."
                    value={typeFilter}
                    onChange={(e) => onTypeFilterChange(e.target.value)}
                    size="small"
                    fullWidth
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Filter size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            </Box>
        </Paper>
    );
}

export default S3FilterBar;
