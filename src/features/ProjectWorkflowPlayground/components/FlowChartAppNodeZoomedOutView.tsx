import { Box, Heading } from '@chakra-ui/react';
import { Handle, Position } from 'reactflow';
import { getWidth } from '../ProjectWorkflow.helpers';
import { IApp } from '@/models/App.model';
import { FlowchartNodeType } from '../ProjectWorkflow.types';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNodeZoomedOutView(props: IApp) {
    const { name, _id } = props;

    return (
        <>
            <Heading width="180px" textAlign="center" size="xl" marginBottom="10px" color="primary.900">
                {name}
            </Heading>
            <Box display="flex" alignItems="center" justifyContent="center">
                <Handle
                    style={{ position: 'relative', left: '4px' }}
                    type="target"
                    id={_id + 'input'}
                    position={Position.Left}
                />{' '}
                <Box display="flex" flexDirection="column">
                    <Box
                        className="flowchart-node"
                        backgroundColor="primary"
                        style={{
                            height: WIDTH / 3,
                            width: WIDTH / 3,
                            borderRadius: '50%',
                        }}
                    ></Box>
                </Box>
                <Handle
                    style={{ position: 'relative', right: '4px' }}
                    type="source"
                    id={_id + 'output'}
                    position={Position.Right}
                />
            </Box>
        </>
    );
}

export default FlowchartAppNodeZoomedOutView;
