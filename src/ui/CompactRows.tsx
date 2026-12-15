import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

/**
 * Dense dashboard list: a caption header and rows that share one column template, so columns line up without a
 * table. Each row is one line with one solid divider, like the dashboard's tables, whatever the height of its cells.
 */
function CompactRows({
    columns,
    header,
    rows,
}: {
    columns: string;
    header: string[];
    rows: { key: string; cells: ReactNode[] }[];
}) {
    const row = { display: 'grid', gridTemplateColumns: columns, columnGap: 1.5, alignItems: 'center', minWidth: 0 };
    return (
        <Box sx={{ minWidth: 0 }}>
            <Box sx={{ ...row, pb: 0.5 }}>
                {header.map((label, index) => (
                    <Typography
                        key={`header-${index}`}
                        variant="caption"
                        color="text.secondary"
                        sx={{ textAlign: index > 0 && index === header.length - 1 ? 'right' : 'left' }}
                        noWrap
                    >
                        {label}
                    </Typography>
                ))}
            </Box>
            {rows.map((line) => (
                <Box key={line.key} sx={{ ...row, py: 0.75, borderTop: 1, borderColor: 'divider', typography: 'data' }}>
                    {line.cells.map((cell, index) => (
                        <Box key={index} sx={{ minWidth: 0 }}>
                            {cell}
                        </Box>
                    ))}
                </Box>
            ))}
        </Box>
    );
}

export default CompactRows;
