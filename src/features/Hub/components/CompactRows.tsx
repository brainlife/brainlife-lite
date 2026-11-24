import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

/** Dense dashboard list: a caption header and rows on one CSS grid, so columns line up without a table. */
function CompactRows({
    columns,
    header,
    rows,
}: {
    columns: string;
    header: string[];
    rows: { key: string; cells: ReactNode[] }[];
}) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: columns, columnGap: 1.5, alignItems: 'center', minWidth: 0 }}>
            {header.map((label, index) => (
                <Typography
                    key={`header-${index}`}
                    variant="caption"
                    color="text.secondary"
                    sx={{ pb: 0.5, textAlign: index > 0 && index === header.length - 1 ? 'right' : 'left' }}
                    noWrap
                >
                    {label}
                </Typography>
            ))}
            {rows.flatMap((row) =>
                row.cells.map((cell, index) => (
                    <Box
                        key={`${row.key}-${index}`}
                        sx={{ minWidth: 0, py: 0.75, borderTop: 1, borderColor: 'divider', typography: 'data' }}
                    >
                        {cell}
                    </Box>
                ))
            )}
        </Box>
    );
}

export default CompactRows;
