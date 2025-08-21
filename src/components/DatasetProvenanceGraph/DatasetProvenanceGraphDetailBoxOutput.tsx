import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { Box, Skeleton, Typography } from '@mui/material';
import { AlertTriangle } from 'lucide-react';
import Datatype from '../Datatype';

function DatasetProvenanceGraphDetailBoxOutput({ node }: { node: IProvOutputNode }) {
    const { data: datatype, isLoading } = useGetDataTypeById(node.datatype?.id);

    if (isLoading) {
        return (
            <Box className="detail-box">
                <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />
            </Box>
        );
    }

    if (!datatype) {
        return (
            <Box
                className="detail-box"
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                borderColor="error"
            >
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }} color="error">
                    <AlertTriangle style={{ marginRight: '8px' }} />
                    Could not find datatype!
                </Typography>
            </Box>
        );
    }

    return (
        <Box className="detail-box">
            <Box
                sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}
            >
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
                    App Output
                </Typography>
                <Typography variant="body2" color="gray">
                    {node.outputId || ''}
                </Typography>
            </Box>

            <Datatype
                size="md"
                displayMode="multi-line"
                supportsGroupAnalysis={!!datatype?.groupAnalysis}
                supportsValidation={!!datatype?.validator}
                useShortName={false}
                name={node.datatype?.name || ''}
                datatypeTags={node.datatypeTags || []}
                annotations={node.tags || []}
            />
            <Typography variant="body2" color="gray" sx={{ marginTop: '0.5rem', fontSize: '12px' }}>
                {datatype?.desc || ''}
            </Typography>
        </Box>
    );
}

export default DatasetProvenanceGraphDetailBoxOutput;
