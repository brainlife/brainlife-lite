import { TableCell, Box, Typography } from '@mui/material';

function EditProjectPermissionsUsersCellMaybeAllowed({ text }: { text?: string }) {
    return (
        <TableCell sx={{ bgcolor: '#fffff0', padding: '8px' }}>
            <Box display="flex" justifyContent="center" alignItems="center">
                {text && (
                    <Typography
                        style={{
                            lineHeight: 'normal',
                            fontSize: '10px',
                            marginLeft: '2px',
                            whiteSpace: 'wrap',
                            textAlign: 'center',
                            color: 'gray',
                        }}
                    >
                        {text}
                    </Typography>
                )}
            </Box>
        </TableCell>
    );
}

export default EditProjectPermissionsUsersCellMaybeAllowed;
