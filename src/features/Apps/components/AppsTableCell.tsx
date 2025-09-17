import { IBrainlifeLiteApp } from '@/models/App.model';
import { Typography, Box, Avatar, Chip } from '@mui/material';
import { CellContext } from '@tanstack/react-table';

function AppsTableCell({ getValue, column, row }: CellContext<IBrainlifeLiteApp, string>) {
    const cellValue = getValue();
    const isGrouped = column.getIsGrouped();

    if (column.id === 'Type') {
        if (isGrouped && row.depth > 0) {
            return '';
        } else if (!isGrouped) {
            return (
                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '12px' }}>
                    {cellValue}
                </Typography>
            );
        } else {
            return <Typography sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>{cellValue}</Typography>;
        }
    } else if (column.id === 'Name') {
        if (row.getIsGrouped()) {
            return '';
        } else {
            const isDeprecated = !!row.original.deprecated_by;

            return (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '1rem',
                        }}
                    >
                        <Avatar sx={{ width: '50px', height: '50px' }} src={row.original.avatar} />
                        {isDeprecated && (
                            <Chip
                                label="Deprecated"
                                color="error"
                                size="small"
                                sx={{ fontSize: '8px', height: '18px', marginTop: '6px', borderRadius: '4px' }}
                                slotProps={{ label: { sx: { padding: '2px' } } }}
                            />
                        )}
                    </Box>
                    <Typography variant="body2">{cellValue}</Typography>
                </Box>
            );
        }
    } else if (column.id === 'Description') {
        return (
            <Box>
                <Typography variant="body2" sx={{ fontSize: '12px' }}>
                    {cellValue}
                </Typography>
            </Box>
        );
    } else if (column.id === 'Github') {
        return (
            <Typography variant="body2" sx={{ fontSize: '12px' }}>
                {cellValue}
            </Typography>
        );
    }
}

export default AppsTableCell;
