import { Handle, NodeProps, Position, useStore } from 'reactflow';
import './FlowchartAppNode.styles.css';
import FlowchartDatatype from './FlowchartDatatype';
import { Box, Heading } from '@chakra-ui/react';
import { stringToColor } from '@/components/Datatype';
import { IDataType } from '@/models/App.model';
import { getWidth } from '../ProjectWorkflow.helpers';
import { FlowchartNodeType, ZOOM_THRESHOLD } from '../ProjectWorkflow.types';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartDatatypeOutputNode({ data }: NodeProps<IDataType>) {
    const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    if (showZoomedOutView) {
        return (
            <>
                <Box display="flex" flexDirection="column">
                    <Heading width="180px" textAlign="center" size="lg" marginBottom="10px">
                        {data.name}
                    </Heading>
                    <Box display="flex" alignItems="center" justifyContent="center">
                        <Box
                            className="datatype-node"
                            style={{
                                height: WIDTH / 3,
                                width: WIDTH / 3,
                                backgroundColor: stringToColor(data.name),
                                border: '6px solid gray',
                                borderRadius: '20%',
                            }}
                        ></Box>
                        <Handle
                            type="source"
                            id={data._id}
                            position={Position.Right}
                            style={{ position: 'relative', right: '4px' }}
                        />
                    </Box>
                </Box>
            </>
        );
    }

    return (
        <>
            <FlowchartDatatype {...data} />
            <Handle type="source" id={data._id} position={Position.Right} />
        </>
    );
}

export default FlowchartDatatypeOutputNode;
