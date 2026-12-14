import { IProvTaskNode } from '@/domains/dataset/useGetDatasetProvenance';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import BaseConfigTable, { IConfigRow } from '@/components/BaseConfigTable/BaseConfigTable';
import DatasetProvenanceGraphDetailBoxFrame from './DatasetProvenanceGraphDetailBoxFrame';

function DatasetProvenanceGraphDetailBoxTask({ node }: { node: IProvTaskNode }) {
    const userFullName = node?.user?.fullname;
    const userEmail = node?.user?.email;

    const nodeConfigExists = node._config && Object.keys(node._config).length > 0;

    const runtimeInMins = node.runtime ? (node.runtime / (1000 * 60)).toFixed(2) : undefined;

    const configs: IConfigRow[] = useMemo(() => {
        return Object.entries(node._config || {}).map(([key, value]) => ({
            key: key,
            value: value.v,
            default: value.default,
        }));
    }, [node._config]);

    return (
        <DatasetProvenanceGraphDetailBoxFrame>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        backgroundColor: 'gray',
                        borderRadius: '4px',
                        padding: '0.2rem 0.4rem',
                        color: 'white',
                    }}
                    color="gray"
                >
                    App
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '12px', marginLeft: '1rem' }} color="gray">
                    Ran in {runtimeInMins} mins
                </Typography>
            </Box>

            <Box sx={{ margin: '0.7rem 0 0.3rem 0' }}>
                <Typography variant="body1">{node.name}</Typography>
            </Box>

            <Box>
                <Typography variant="body2" color="gray" sx={{ fontSize: '12px' }}>
                    {node.service} {node.serviceBranch}
                </Typography>
                {userFullName && (
                    <Typography variant="body2" color="gray" sx={{ fontSize: '12px' }}>
                        Run by {userFullName} {userEmail ? `<${userEmail}>` : ''}
                    </Typography>
                )}
                <Typography variant="body2" color="gray" sx={{ fontSize: '12px', marginTop: '0.5rem' }}>
                    {node.desc}
                </Typography>
            </Box>
            <Box sx={{ marginTop: '1rem' }}>
                {nodeConfigExists ? (
                    <Accordion
                        slotProps={{ transition: { unmountOnExit: true } }}
                        disableGutters
                        sx={{ minHeight: '0px' }}
                        variant="outlined"
                    >
                        <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                            <Typography variant="body2">Validation</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <BaseConfigTable configs={configs} />
                        </AccordionDetails>
                    </Accordion>
                ) : (
                    <Typography variant="body2" color="warning">
                        No Configs
                    </Typography>
                )}
            </Box>
        </DatasetProvenanceGraphDetailBoxFrame>
    );
}

export default DatasetProvenanceGraphDetailBoxTask;
