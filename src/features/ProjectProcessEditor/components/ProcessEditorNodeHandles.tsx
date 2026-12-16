import type { ProcessEditorNodeHandle } from '@/domains/instance/ProcessGraph.model';
import { Box } from '@mui/material';
import { Handle, Position } from 'reactflow';

const HANDLE_SIZE = 14;

function ProcessEditorNodeHandles({
    handles,
    borderColor,
}: {
    handles: ProcessEditorNodeHandle[];
    borderColor: string;
}) {
    return (
        <>
            {handles.map((handle) => {
                const isTarget = handle.type === 'target';
                return (
                    <Box
                        key={handle.id}
                        sx={{
                            position: 'absolute',
                            top: handle.top - HANDLE_SIZE / 2,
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
                                top: 0,
                                left: 0,
                                right: 'auto',
                                transform: 'none',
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

export default ProcessEditorNodeHandles;
