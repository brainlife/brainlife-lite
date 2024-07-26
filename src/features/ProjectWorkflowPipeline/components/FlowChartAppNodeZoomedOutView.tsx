import { Box, Heading } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Handle, Position } from 'reactflow';
import { getHeight, getWidth } from '../ProjectWorkflow.helpers';
import { IApp } from '@/models/App.model';
import { FlowchartNodeType } from '../ProjectWorkflow.types';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNodeZoomedOutView(props: IApp) {
    const { name, stats, avatar, _id } = props;

    const height = useMemo(() => {
        return getHeight(FlowchartNodeType.AppNode, props);
    }, [props]);

    return (
        <>
            <Heading width="180px" textAlign="center" size="lg" marginBottom="10px">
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
                        backgroundColor="primary.200"
                        border="6px solid"
                        borderColor="primary"
                        style={{
                            height: WIDTH / 1.2,
                            width: WIDTH / 1.2,
                            borderRadius: '20%',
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
