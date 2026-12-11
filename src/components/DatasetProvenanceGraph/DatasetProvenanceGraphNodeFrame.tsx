import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { Handle, Position } from 'reactflow';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';

interface IDatasetProvenanceGraphNodeFrameProps {
    id: string;
    selected: boolean;
    bgcolor: string;
    title: ReactNode;
    children: ReactNode;
}

function DatasetProvenanceGraphNodeFrame({
    id,
    selected,
    bgcolor,
    title,
    children,
}: IDatasetProvenanceGraphNodeFrameProps) {
    return (
        <>
            <Box
                position="absolute"
                left="-110px"
                width="300px"
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
                textAlign="center"
                sx={{ bottom: `${NODE_SIZE + 10}px`, maxWidth: '300px', whiteSpace: 'wrap' }}
            >
                {title}
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box
                width={NODE_SIZE}
                height={NODE_SIZE}
                bgcolor={bgcolor}
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
                textAlign="center"
                borderRadius="50%"
                sx={{ whiteSpace: 'wrap', ...(selected && { outline: '4px dashed', outlineColor: 'secondary.dark' }) }}
                data-testid="provenance-node-circle"
            >
                {children}
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeFrame;
