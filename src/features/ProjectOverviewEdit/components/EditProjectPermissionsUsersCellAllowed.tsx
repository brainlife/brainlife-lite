import { Box, TableCell, Typography } from '@mui/material';
import { CheckIcon } from 'lucide-react';

function EditProjectPermissionsUsersCellAllowed({ text }: { text?: string }) {
    return (
        <TableCell sx={{ bgcolor: '#f0fff4', padding: '8px' }}>
            <Box display="flex" justifyContent="center" alignItems="center">
                <CheckIcon color="green" />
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

export default EditProjectPermissionsUsersCellAllowed;
