import { useAuth } from '@/app/AuthContext';
import { datasetQueries, IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { Accordion, AccordionDetails, AccordionSummary, Box, Skeleton, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import DisplayValidatorResult from '@/domains/task/DisplayValidatorResult';
import { isValidatorService } from '@/domains/task/Task.helpers';
import { useQuery } from '@tanstack/react-query';

function DatasetModalDetailsValidation({
    dataset,
    unmountOnExit = true,
    variant = 'outlined',
}: {
    dataset: Pick<IDatasetDetail, '_id' | 'datatype' | 'prov'>;
    unmountOnExit?: boolean;
    variant?: 'outlined' | 'elevation';
}) {
    const { auth } = useAuth();
    const savedProduct = useQuery(datasetQueries.product(dataset._id));
    const task = dataset.prov?.task;
    const validatorTask = isValidatorService(task?.service ?? '') ? task : undefined;
    const result = savedProduct.data?.product;
    if (!validatorTask && !result?.brainlife?.length && !result?.warnings?.length && !result?.errors?.length) {
        return null;
    }

    return (
        <Box sx={{ mb: 2 }}>
            <Accordion
                slotProps={{ transition: { unmountOnExit: unmountOnExit } }}
                disableGutters
                defaultExpanded
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 0.5,
                    boxShadow: 'none',
                    minHeight: 0,
                    '&:before': { display: 'none' },
                }}
                variant={variant}
            >
                <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                    <Typography variant="body2">{validatorTask ? 'Validation Result' : 'Product'}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    {savedProduct.isLoading ? (
                        <Skeleton height={120} />
                    ) : (
                        <DisplayValidatorResult
                            token={auth.jwt}
                            key={dataset._id}
                            validatorTask={validatorTask}
                            outputId={dataset.prov?.output_id}
                            outputDatatype={dataset.datatype?._id}
                            savedProduct={savedProduct.data ?? undefined}
                            skipFollow={false}
                        />
                    )}
                </AccordionDetails>
            </Accordion>
        </Box>
    );
}

export default DatasetModalDetailsValidation;
