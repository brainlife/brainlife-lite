import { TBrainlifeProduct } from '@/domains/task/Product.model';
import { Box } from '@mui/material';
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
        <Box sx={{ width: '100%' }}>
            <a download={download} href={href}>
                {brainlifeProduct.type.includes('image/') && (
                    <img
                        src={href}
                        alt={brainlifeProduct.name ?? 'Product image'}
                        style={{ width: '100%', maxWidth: '500px' }}
                    />
                )}
            </a>
        </Box>
    );
}

export default ProductImagePNGDisplay;
