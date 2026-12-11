import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { Handle, Position } from 'reactflow';
import { NODE_SIZE } from './DatasetProvenanceGraph.utils';

interface IDatasetProvenanceGraphNodeFrameProps {
    id: string;
    selected: boolean;
    background: string;
    title: ReactNode;
    children: ReactNode;
}

function DatasetProvenanceGraphNodeFrame({
    id,
    selected,
    background,
    title,
    children,
}: IDatasetProvenanceGraphNodeFrameProps) {
    return (
        <>
            <Box
                sx={{
                    position: 'absolute',
                    bottom: `${NODE_SIZE + 10}px`,
                    left: '-110px',
                    width: '300px',
                    maxWidth: '300px',
                    whiteSpace: 'wrap',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                }}
            >
                {title}
            </Box>
            <Handle type="target" id={`${id}-target`} position={Position.Left} />
            <Box
                sx={{
                    width: `${NODE_SIZE}px`,
                    height: `${NODE_SIZE}px`,
                    background,
                    whiteSpace: 'wrap',
                    borderRadius: '50%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    ...(selected && { outline: '4px dashed', outlineColor: 'secondary.dark' }),
                }}
            >
                {children}
            </Box>
            <Handle type="source" id={`${id}-source`} position={Position.Right} />
        </>
    );
}

export default DatasetProvenanceGraphNodeFrame;
