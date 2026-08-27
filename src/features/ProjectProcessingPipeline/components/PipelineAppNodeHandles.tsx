import type { IPipelineNodeHandle } from '@/features/ProjectProcessingPipeline/pipeline.types';
import { Box } from '@mui/material';
import { Handle, Position } from 'reactflow';

const HANDLE_SIZE = 15;

function PipelineAppNodeHandles({ handles, borderColor }: { handles: IPipelineNodeHandle[]; borderColor: string }) {
    return (
        <>
            {handles.map((handle) => {
                const isTarget = handle.type === 'target';
                const half = HANDLE_SIZE / 2;
                return (
                    <Box
                        key={handle.id}
                        sx={{
                            position: 'absolute',
                            top: handle.top - (half + 3),
                            transform: isTarget ? 'translateX(-50%)' : 'translateX(50%)',
                            left: isTarget ? 2.5 : 'auto',
                            right: isTarget ? 'auto' : 2.5,
                            width: HANDLE_SIZE,
                            height: HANDLE_SIZE,
                            zIndex: 999,
                        }}
                    >
                        <Handle
                            id={handle.id}
                            type={handle.type}
                            position={isTarget ? Position.Left : Position.Right}
                            style={{
                                width: '100%',
                                height: '100%',
                                background: 'white',
                                border: '3px solid',
                                borderColor,
                                boxSizing: 'border-box',
                            }}
                        />
                    </Box>
                );
            })}
        </>
    );
}

export default PipelineAppNodeHandles;
