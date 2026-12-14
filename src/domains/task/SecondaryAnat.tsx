import { Box, Typography } from '@mui/material';
import LoadingImage from '@/ui/LoadingImage';

function SecondaryAnat({
    validatorTaskId,
    outputId,
    token,
}: {
    validatorTaskId: string | undefined;
    outputId: string | undefined;
    token: string | undefined;
}) {
    if (!validatorTaskId || !outputId || !token) {
        return (
            <Typography variant="body2" color="warning">
                Could not get images.
            </Typography>
        );
    }

    const baseURL = `${import.meta.env.VITE_WAREHOUSE_API_URL}secondary/${validatorTaskId}/${outputId}/secondary/`;

    const sagittalURL = `${baseURL}x.png?at=${token}`;
    const coronalURL = `${baseURL}y.png?at=${token}`;
    const axialURL = `${baseURL}z.png?at=${token}`;

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Box>
                <Typography variant="body2">Sagittal</Typography>
                <LoadingImage src={sagittalURL} alt="sagittal" />
            </Box>
            <Box>
                <Typography variant="body2">Coronal</Typography>
                <LoadingImage src={coronalURL} alt="coronal" />
            </Box>
            <Box>
                <Typography variant="body2">Axial</Typography>
                <LoadingImage src={axialURL} alt="axial" />
            </Box>
        </Box>
    );
}

export default SecondaryAnat;
