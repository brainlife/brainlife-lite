import { Box, TableCell, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';

function EditProjectPermissionsUsersCellNotAllowed({ text }: { text?: string }) {
    return (
        <TableCell sx={{ bgcolor: '#fff5f5', padding: '8px' }}>
            <Box display="flex" justifyContent="center" alignItems="center">
                <XIcon color="red" />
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

export default EditProjectPermissionsUsersCellNotAllowed;
