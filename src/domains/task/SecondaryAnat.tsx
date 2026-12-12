import { useAuth } from '@/app/AuthContext';
import { Box, Typography } from '@mui/material';
import LoadingImage from '@/components/LoadingImage';

function SecondaryAnat({
    validatorTaskId,
    outputId,
}: {
    validatorTaskId: string | undefined;
    outputId: string | undefined;
}) {
    const { auth } = useAuth();

    if (!validatorTaskId || !outputId || !auth.jwt) {
        return (
            <Typography variant="body2" color="warning">
                Could not get images.
            </Typography>
        );
    }

    const baseURL = `${import.meta.env.VITE_WAREHOUSE_API_URL}/secondary/${validatorTaskId}/${outputId}/secondary/`;

    const sagittalURL = `${baseURL}x.png?at=${auth.jwt}`;
    const coronalURL = `${baseURL}/y.png?at=${auth.jwt}`;
    const axialURL = `${baseURL}/z.png?at=${auth.jwt}`;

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
