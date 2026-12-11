import Product from '@/components/Product';
import Secondary from '@/components/Secondary/Secondary';
import useGetProductByTaskId from '@/domains/task/useGetProductByTaskId';
import { ITask } from '@/domains/instance/Instance.model';
import { Alert, Box, Skeleton, Typography } from '@mui/material';

function DisplayValidatorResult({
    validatorTask,
    outputId,
    outputDatatype,
}: {
    validatorTask: ITask | undefined;
    outputId: string | undefined;
    outputDatatype: string | undefined;
}) {
    const { data, isLoading } = useGetProductByTaskId(validatorTask?._id);

    const warnings = data?.product?.warnings || [];
    const errors = data?.product?.errors || [];

    if (isLoading) {
        return <Skeleton width="100%" height="200px" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    }

    return (
        <Box>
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

            {data && <Product product={data} />}

            {validatorTask && (
                <Box sx={{ marginTop: '1rem' }}>
                    <Secondary
                        datatypeId={outputDatatype}
                        validatorTask={validatorTask}
                        outputId={outputId}
                        product={data}
                    />
                </Box>
            )}
        </Box>
    );
}

export default DisplayValidatorResult;
