import Product from './Product';
import Secondary from './Secondary';
import useGetProductByTaskId from '@/domains/task/useGetProductByTaskId';
import { IProduct } from '@/domains/task/Product.model';
import { ITask } from '@/domains/instance/Instance.model';
import { Alert, Box, Skeleton, Typography } from '@mui/material';

function DisplayValidatorResult({
    validatorTask,
    outputId,
    outputDatatype,
    savedProduct,
    skipFollow = true,
    outputArchived = false,
    token,
}: {
    validatorTask: ITask | undefined;
    outputId: string | undefined;
    outputDatatype: string | undefined;
    savedProduct?: IProduct;
    skipFollow?: boolean;
    /** True when this product belongs to a dataset that is already archived (e.g. the dataset modal). */
    outputArchived?: boolean;
    token: string | undefined;
}) {
    const taskProduct = useGetProductByTaskId(savedProduct ? undefined : validatorTask?._id);
    const data = savedProduct ?? taskProduct.data;

    const warnings = data?.product?.warnings || [];
    const errors = data?.product?.errors || [];

    if (taskProduct.isLoading) {
        return <Skeleton width="100%" height="200px" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    if (!data && taskProduct.isError) {
        return <Typography color="error">Error loading validation result</Typography>;
    }

    // Warehouse does not archive an output whose validator reported any error
    // (warehouse-next bin/validator-archive-skip.js), but the validator task still
    // finishes, so say plainly that nothing was saved.
    const notArchived = errors.length > 0 && !outputArchived;

    return (
        <Box>
            {notArchived && (
                <Alert severity="error" sx={{ marginBottom: '8px' }} data-testid="validator-not-archived">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Validation failed: this output was not archived.
                    </Typography>
                    <Typography variant="body2">
                        No dataset was saved. Fix the errors below (often the App&apos;s output layout) and rerun.
                    </Typography>
                </Alert>
            )}
            {warnings.map((warning, index) => (
                <Alert
                    severity="warning"
                    key={index}
                    slotProps={{
                        message: { sx: { paddingY: '4px' } },
                        icon: { sx: { fontSize: '16px' } },
                    }}
                    sx={{ padding: '4px 8px', marginBottom: '8px' }}
                >
                    <Typography
                        variant="body2"
                        sx={{ lineHeight: 'normal', fontSize: '12px', wordBreak: 'break-word' }}
                    >
                        Warning: {warning}
                    </Typography>
                </Alert>
            ))}
            {errors.map((error, index) => (
                <Alert
                    severity="error"
                    key={index}
                    slotProps={{
                        message: { sx: { paddingY: '4px' } },
                        icon: { sx: { fontSize: '16px' } },
                    }}
                    sx={{ padding: '4px 8px', marginBottom: '8px' }}
                >
                    <Typography
                        variant="body2"
                        sx={{ lineHeight: 'normal', fontSize: '12px', wordBreak: 'break-word' }}
                    >
                        Error: {error}
                    </Typography>
                </Alert>
            ))}

            {data && <Product product={data} skipFollow={skipFollow} />}

            {validatorTask && (
                <Box sx={{ marginTop: '1rem' }}>
                    <Secondary
                        datatypeId={outputDatatype}
                        validatorTask={validatorTask}
                        outputId={outputId}
                        product={data}
                        skipFollow={skipFollow}
                        token={token}
                    />
                </Box>
            )}
        </Box>
    );
}

export default DisplayValidatorResult;
