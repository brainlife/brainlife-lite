import { Box } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import FlowchartAppDatatype from './FlowchartAppDatatype';
import { generateDatatypeId } from '@/utils/Datatype.helpers';

function FlowchartAppDatatypeNode({
    isInputOrOutput,
    nodeId,
    datatypeId,
    datatypeTags,
}: {
    isInputOrOutput: 'input' | 'output';
    nodeId: string;
    datatypeId: string;
    datatypeTags: string[];
}) {
    const updateNodeInternals = useUpdateNodeInternals();
    const id = useMemo(() => {
        return generateDatatypeId(datatypeId, datatypeTags);
    }, [datatypeId, datatypeTags]);

    useEffect(() => {
        updateNodeInternals(nodeId);
    }, [nodeId, datatypeId, isInputOrOutput, updateNodeInternals]);

    return (
        <Box position="relative">
            {isInputOrOutput === 'input' && (
                <Handle style={{ zIndex: 999 }} type="target" id={`${nodeId}:${id}-input`} position={Position.Left} />
            )}
            <FlowchartAppDatatype
                datatypeTags={datatypeTags}
                isInputOrOutput={isInputOrOutput}
                datatypeId={datatypeId}
            />
            {isInputOrOutput === 'output' && (
                <Handle style={{ zIndex: 999 }} type="source" id={`${nodeId}:${id}-output`} position={Position.Right} />
            )}
        </Box>
    );
}

export default FlowchartAppDatatypeNode;
