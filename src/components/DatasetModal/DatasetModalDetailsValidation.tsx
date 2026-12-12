import { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import DisplayValidatorResult from '@/domains/task/DisplayValidatorResult';
import { useQuery } from '@tanstack/react-query';
import { taskQueries } from '@/domains/task/taskQueries';

function DatasetModalDetailsValidation({
    dataset,
    unmountOnExit = true,
    variant = 'outlined',
}: {
    dataset: IDatasetDetail;
    unmountOnExit?: boolean;
    variant?: 'outlined' | 'elevation';
}) {
    // we know this is the validation task because we check for that in the parent component
    const { data: validationTask, isError } = useQuery(taskQueries.detail(dataset?.prov?.task?._id));

    // Purposefully do not show loading state...it just doesn't look/feel as good
    // if (isLoading) {
    //     return <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />;
    // }

    if (isError) {
        return (
            <Typography color="error" variant="body2">
                Error loading validation result
            </Typography>
        );
    }

    return (
        <Box>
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
                    <Typography variant="body2">Validation Result</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <DisplayValidatorResult
                        validatorTask={validationTask}
                        outputId={dataset.prov?.output_id}
                        outputDatatype={dataset.datatype?._id}
                    />
                </AccordionDetails>
            </Accordion>
        </Box>
    );
}

export default DatasetModalDetailsValidation;
