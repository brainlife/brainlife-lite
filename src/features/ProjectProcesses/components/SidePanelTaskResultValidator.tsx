import Product from '@/components/Product';
import Secondary from '@/components/Secondary/Secondary';
import useGetProductByTaskId from '@/hooks/useGetProductByTaskId';
import { ITask, ITaskOutput } from '@/models/Instance.model';
import { Alert, Box, Typography } from '@mui/material';

function SidePanelTaskResultValidator({
    validatorTask,
    secondaryArchiveTask,
    output,
}: {
    validatorTask: ITask | undefined;
    secondaryArchiveTask: ITask | undefined;
    output: ITaskOutput;
}) {
    const { data, isLoading } = useGetProductByTaskId(validatorTask?._id);

    const warnings = data?.product?.warnings || [];
    const errors = data?.product?.errors || [];

    if (isLoading) {
        return <>...loading</>;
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
                        datatypeId={output.datatype}
                        validatorTask={validatorTask}
                        outputId={output.id}
                        product={data}
                    />
                </Box>
            )}
        </Box>
    );
}

export default SidePanelTaskResultValidator;
