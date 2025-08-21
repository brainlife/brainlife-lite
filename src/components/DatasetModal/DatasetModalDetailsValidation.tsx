import useGetTaskById from '@/hooks/useGetTaskById';
import { IDataset } from '@/models/Dataset.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import DisplayValidatorResult from '../DisplayValidatorResult';

function DatasetModalDetailsValidation({
    dataset,
    unmountOnExit = true,
    variant = 'outlined',
}: {
    dataset: IDataset;
    unmountOnExit?: boolean;
    variant?: 'outlined' | 'elevation';
}) {
    // we know this is the validation task because we check for that in the parent component
    const { data: validationTask, isLoading, isError } = useGetTaskById(dataset?.prov?.task?._id);

    if (isLoading) {
        return <CircularProgress size={20} color="primary" />;
    }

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
                sx={{ minHeight: '0px' }}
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
