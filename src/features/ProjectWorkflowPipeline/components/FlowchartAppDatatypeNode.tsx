import { Box } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import FlowchartAppDatatype from './FlowchartAppDatatype';
import { generateDatatypeId } from '../ProjectWorkflow.helpers';

function FlowchartAppDatatypeNode({
    isInputOrOutput,
    appId,
    datatypeId,
    datatypeTags,
}: {
    isInputOrOutput: 'input' | 'output';
    appId: string;
    datatypeId: string;
    datatypeTags: string[];
}) {
    const updateNodeInternals = useUpdateNodeInternals();
    const id = useMemo(() => {
        return generateDatatypeId(datatypeId, datatypeTags);
    }, [datatypeId, datatypeTags]);

    useEffect(() => {
        updateNodeInternals(appId);
    }, [appId, datatypeId, isInputOrOutput, updateNodeInternals]);

    return (
        <Box position="relative">
            {isInputOrOutput === 'input' && (
                <Handle style={{ zIndex: 999 }} type="target" id={`${appId}:${id}-input`} position={Position.Left} />
            )}
            <FlowchartAppDatatype
                datatypeTags={datatypeTags}
                isInputOrOutput={isInputOrOutput}
                datatypeId={datatypeId}
            />
            {isInputOrOutput === 'output' && (
                <Handle style={{ zIndex: 999 }} type="source" id={`${appId}:${id}-output`} position={Position.Right} />
            )}
        </Box>
    );
}

export default FlowchartAppDatatypeNode;
