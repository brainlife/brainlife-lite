import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { assessmentImages, ReviewConfig } from './review';

export default function ReviewAssessmentImages({
    config,
    inventory,
}: {
    config: ReviewConfig;
    inventory: ReturnType<typeof assessmentImages>;
}) {
    return (
        <Box component="details">
            <Box component="summary" sx={{ cursor: 'pointer' }}>
                Assessment images ({inventory.length})
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                Each review opens one reference and one registered result together.
            </Typography>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small" aria-label="Assessment images">
                    <TableHead>
                        <TableRow>
                            {[
                                'Subject',
                                'Role',
                                config.blindReview ? 'Entry' : 'Team / method',
                                'Image',
                                ...(!config.blindReview ? ['File'] : []),
                            ].map((label) => (
                                <TableCell key={label}>{label}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {inventory.map((image, index) => (
                            <TableRow key={index}>
                                <TableCell>{image.subject}</TableCell>
                                <TableCell>{image.role}</TableCell>
                                <TableCell>{image.submission}</TableCell>
                                <TableCell>{image.image}</TableCell>
                                {!config.blindReview && (
                                    <TableCell sx={{ overflowWrap: 'anywhere' }}>{image.path}</TableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
