import { IBrainlifeProductPlotly, IProduct, TBrainlifeProduct } from '@/domains/task/Product.model';
import { Alert, AlertColor, Box, Tab, Tabs, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import BrainlifePlotly from '@/components/Plotly';
import ProductImagePNGDisplay from './ProductImagePNGDisplay';

const alertTypes = ['error', 'info', 'danger', 'warning', 'success'];

const filterFollow = (brainlifeProducts: TBrainlifeProduct[], skipFollow: boolean) => {
    if (!skipFollow) return brainlifeProducts;
    return brainlifeProducts.filter((brainlifeProduct) => !brainlifeProduct._follow);
};

/**
 * Product is data that is produced from the app or validator task. It is usually
 * used to display QA tools and is saved in the DB as opposed to secondary which is archived
 * to the disk.
 */
function Product({ product, skipFollow = true }: { product: IProduct | undefined; skipFollow?: boolean }) {
    const [selectedTab, setSelectedTab] = useState(0);

    const alerts = useMemo(() => {
        if (!product?.product?.brainlife) return [];
        let items = product.product.brainlife.filter((brainlifeProduct) => alertTypes.includes(brainlifeProduct.type));

        if (skipFollow) items = filterFollow(items, skipFollow);
        return items;
    }, [product?.product?.brainlife, skipFollow]);

    const plots = useMemo(() => {
        if (!product?.product?.brainlife) return [];
        let items = product.product.brainlife.filter((product) => product.type === 'plotly');
        if (skipFollow) items = filterFollow(items, skipFollow);
        return items;
    }, [product?.product?.brainlife, skipFollow]);

    const images = useMemo(() => {
        if (!product?.product?.brainlife) return [];
        let items = product.product.brainlife.filter((product) => product.type.startsWith('image/'));
        if (skipFollow) items = filterFollow(items, skipFollow);
        return items;
    }, [product?.product?.brainlife, skipFollow]);

    const selectedProduct = selectedTab < plots.length ? plots[selectedTab] : images[selectedTab - plots.length];
    const shouldShowTabs = plots.length + images.length > 0;

    return (
        <Box>
            {alerts.map((alertProduct, index) => (
                <Alert
                    key={index}
                    slotProps={{
                        message: { sx: { paddingY: '4px' } },
                        icon: { sx: { marginRight: '16px' } },
                    }}
                    sx={{ padding: '4px 8px', marginBottom: '8px' }}
                    severity={alertProduct.type === 'danger' ? 'error' : (alertProduct.type as AlertColor)} // this is safe because we filter alerts above
                >
                    <Typography
                        variant="body2"
                        sx={{ lineHeight: 'normal', fontSize: '12px', wordBreak: 'break-word' }}
                    >
                        {alertProduct.msg}
                    </Typography>
                </Alert>
            ))}
            {shouldShowTabs && (
                <Tabs
                    value={selectedTab}
                    sx={{ minHeight: '20px' }}
                    onChange={(_, value) => setSelectedTab(value)}
                    variant="scrollable"
                >
                    {plots.map((plot, index) => (
                        <Tab
                            key={index}
                            value={index}
                            label={plot.name}
                            sx={{
                                fontSize: '10px',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                        />
                    ))}
                    {images.map((image, index) => (
                        <Tab
                            key={index}
                            value={plots.length + index}
                            label={image.name}
                            sx={{
                                fontSize: '10px',
                                color: 'primary.main',
                                padding: '6px 8px',
                                minHeight: '0px',
                            }}
                        />
                    ))}
                </Tabs>
            )}
            {selectedProduct && (
                <Box sx={{ height: '100%', width: '100%', padding: '1rem 0' }}>
                    {selectedProduct.type === 'plotly' ? (
                        <BrainlifePlotly
                            plotlyData={(selectedProduct as IBrainlifeProductPlotly).data as Plotly.Data[]}
                            plotlyLayout={(selectedProduct as IBrainlifeProductPlotly).layout}
                        />
                    ) : (
                        <ProductImagePNGDisplay brainlifeProduct={selectedProduct} />
                    )}
                </Box>
            )}
        </Box>
    );
}

export default Product;
