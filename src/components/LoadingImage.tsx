import { Box, CircularProgress } from '@mui/material';
import { useState } from 'react';

function LoadingImage(props: JSX.IntrinsicElements['img']) {
    const [isLoading, setIsLoading] = useState(true);

    return (
        <Box>
            <Box style={{ display: isLoading ? 'block' : 'none', width: '50px', height: '50px' }}>
                <CircularProgress size={20} />
            </Box>
            <img
                {...props}
                style={{ ...props.style, display: isLoading ? 'none' : 'block' }}
                onLoad={() => setIsLoading(false)}
            />
        </Box>
    );
}

export default LoadingImage;
