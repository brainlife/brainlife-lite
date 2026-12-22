import Product from '@/domains/task/Product';
import type { ProcessGraph, ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import type { IProduct } from '@/domains/task/Product.model';
import useGetProductByTaskId from '@/domains/task/useGetProductByTaskId';
import { ITask } from '@/domains/instance/Instance.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import SidePanelTaskResultOutput from './SidePanelTaskResultOutput';

function SidePanelTaskProduct({
    appTaskName,
    product,
    isLoading,
    isError,
}: {
    appTaskName: ITask['name'];
    product: IProduct | null | undefined;
    isLoading: boolean;
    isError: boolean;
}) {
    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    border: '1px solid #ccc',
                    padding: '0.5rem',
                    borderRadius: '4px',
                }}
            >
                <CircularProgress color="primary" size={20} />
            </Box>
        );
    }

    if (isError) {
        return (
            <Typography color="error" variant="body2">
                There was an error retrieving the result for this app
            </Typography>
        );
    }

    if (product) {
        return (
            <Accordion
                slotProps={{ transition: { unmountOnExit: true } }}
                disableGutters
                defaultExpanded
                sx={{ minHeight: '0px', marginBottom: '1rem' }}
                variant="outlined"
            >
                <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                    {appTaskName} Result
                </AccordionSummary>
                <AccordionDetails sx={{ border: 'none' }}>
                    <Box sx={{ width: '100%' }}>
                        <Product product={product} />
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    }

    return null;
}

function SidePanelTaskResults({
    appTask,
    graph,
    tasksById,
}: {
    appTask: ITask;
    graph: ProcessGraph;
    tasksById: Map<string, ITask>;
}) {
    const outputNodes = useMemo(
        () =>
            graph.nodes.filter(
                (node): node is ProcessGraphDataNode =>
                    node.kind === 'data' && node.role === 'output' && node.producerTaskId === appTask._id
            ),
        [appTask._id, graph.nodes]
    );

    const { data, isLoading, isError } = useGetProductByTaskId(appTask._id);

    return (
        <Box>
            <Box sx={{ marginBottom: '1rem' }}>
                <SidePanelTaskProduct
                    appTaskName={appTask.name}
                    product={data}
                    isLoading={isLoading}
                    isError={isError}
                />
            </Box>

            {outputNodes.map((dataNode) => (
                <Box sx={{ marginBottom: '1rem' }} key={dataNode.id}>
                    <SidePanelTaskResultOutput dataNode={dataNode} appTask={appTask} tasksById={tasksById} />
                </Box>
            ))}
        </Box>
    );
}

export default SidePanelTaskResults;
