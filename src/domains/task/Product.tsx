import { IBrainlifeProductPlotly, IProduct } from '@/domains/task/Product.model';
import { Alert, AlertColor, Box, Tab, Tabs, Typography } from '@mui/material';
import { useState } from 'react';
import BrainlifePlotly from '@/components/Plotly';
import ProductImagePNGDisplay from './ProductImagePNGDisplay';

const alertTypes = ['error', 'info', 'danger', 'warning', 'success'];

/**
 * Product is data that is produced from the app or validator task. It is usually
 * used to display QA tools and is saved in the DB as opposed to secondary which is archived
 * to the disk.
 */
function Product({ product, skipFollow = true }: { product: IProduct | undefined; skipFollow?: boolean }) {
    const [selectedTab, setSelectedTab] = useState(0);

    const items = (product?.product?.brainlife ?? []).filter((item) => !skipFollow || !item._follow);
    const alerts = items.filter((item) => alertTypes.includes(item.type));
    const tabs = [
        ...items.filter((item) => item.type === 'plotly'),
        ...items.filter((item) => item.type.startsWith('image/')),
    ];
    // Show the validator's own results before the products inherited from its app.
    tabs.sort((first, second) => Number(!!first._follow) - Number(!!second._follow));
    const activeTab = selectedTab < tabs.length ? selectedTab : 0;
    const selectedProduct = tabs[activeTab];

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
            {tabs.length > 0 && (
                <Tabs
                    value={activeTab}
                    sx={{ minHeight: '20px' }}
                    onChange={(_, value) => setSelectedTab(value)}
                    variant="scrollable"
                >
                    {tabs.map((item, index) => (
                        <Tab
                            key={index}
                            value={index}
                            label={item.name}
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
                    {selectedProduct.desc && <Typography variant="body2">{selectedProduct.desc}</Typography>}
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
