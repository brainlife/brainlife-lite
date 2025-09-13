import { getAuth } from '@/Auth';
import { Box, Typography } from '@mui/material';
import LoadingImage from '../LoadingImage';

function SecondaryAnat({
    validatorTaskId,
    outputId,
}: {
    validatorTaskId: string | undefined;
    outputId: string | undefined;
}) {
    const { jwt } = getAuth();

    const baseURL = `${import.meta.env.VITE_WAREHOUSE_API_URL}/secondary/${validatorTaskId}/${outputId}/secondary/`;

    const sagittalURL = `${baseURL}x.png?at=${jwt}`;
    const coronalURL = `${baseURL}/y.png?at=${jwt}`;
    const axialURL = `${baseURL}/z.png?at=${jwt}`;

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
