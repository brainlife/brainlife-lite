import { Box, MenuItem, Pagination, Select, Typography } from '@mui/material';

function PaginationBar({
    pageIndex,
    pageCount,
    pageSize,
    pageSizeOptions,
    disabled = false,
    onPageChange,
    onPageSizeChange,
    labelText = 'Rows per page',
}: {
    pageIndex: number;
    pageCount: number;
    pageSize: number;
    pageSizeOptions: readonly number[];
    disabled?: boolean;
    onPageChange: (pageIndex: number) => void;
    onPageSizeChange: (pageSize: number) => void;
    labelText?: string;
}) {
    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap',
                py: 1,
            }}
        >
            <Pagination
                size="small"
                count={Math.max(pageCount, 1)}
                boundaryCount={2}
                siblingCount={2}
                page={pageIndex + 1}
                onChange={(_, value) => onPageChange(value - 1)}
                disabled={disabled || pageCount === 0}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}>
                    {labelText}
                </Typography>
                <Select
                    size="small"
                    value={pageSize}
                    onChange={(event) => onPageSizeChange(Number(event.target.value))}
                    disabled={disabled}
                    sx={{ width: 88, fontSize: '0.75rem' }}
                >
                    {pageSizeOptions.map((option) => (
                        <MenuItem key={option} value={option} sx={{ fontSize: '0.75rem' }}>
                            {option}
                        </MenuItem>
                    ))}
                </Select>
            </Box>
        </Box>
    );
}

export default PaginationBar;
