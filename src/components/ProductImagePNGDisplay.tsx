import { TBrainlifeProduct } from '@/models/Product.model';
import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';

function ProductImagePNGDisplay({ brainlifeProduct }: { brainlifeProduct: TBrainlifeProduct }) {
    const download = useMemo(() => {
        if (!brainlifeProduct.type) return '';
        const imageType = brainlifeProduct.type.split('/')[1];
        return `image.${imageType}`;
    }, [brainlifeProduct.type]);

    const href = useMemo(() => {
        return `data:${brainlifeProduct.type};base64,${brainlifeProduct.base64}`;
    }, [brainlifeProduct.base64, brainlifeProduct.type]);

    return (
        <Box>
            <Typography variant="body2">{brainlifeProduct?.name}</Typography>
            <a download={download} href={href}>
                {brainlifeProduct.type.includes('image/') && <img src={href} />}
            </a>
        </Box>
    );
}

export default ProductImagePNGDisplay;
