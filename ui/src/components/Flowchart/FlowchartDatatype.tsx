import { Box, Heading } from '@chakra-ui/react';
import { useMemo } from 'react';
import { IDataType } from '../../hooks/useGetDataTypes';
import { stringToColor } from '../Datatype';
import FlowchartDatatypeNodeDatatypeTags from './FlowchartDatatypeNodeDatatypeTags';
import { DATATYPE_NODE_HEIGHT, DATATYPE_NODE_WIDTH } from './utils';
import { useStore } from 'reactflow';

function FlowchartDatatype({ name, datatype_tags = [] }: IDataType) {
    const showContent = useStore((s) => s.transform[2] >= 0.55);

    const computedColor = useMemo(() => {
        return stringToColor(name);
    }, [name]);

    return (
        <>
            <Box
                style={{
                    height: DATATYPE_NODE_HEIGHT,
                    width: DATATYPE_NODE_WIDTH,
                }}
                className="datatype-node-container"
            >
                <Heading noOfLines={showContent ? 1 : 2} textAlign="center" size={showContent ? 'sm' : 'lg'}>
                    {name}
                </Heading>
                <Box
                    display={showContent ? 'block' : 'none'}
                    overflowY="auto"
                    style={{ height: DATATYPE_NODE_HEIGHT - 30 }}
                    color={computedColor}
                >
                    <FlowchartDatatypeNodeDatatypeTags datatypeTags={datatype_tags} />
                </Box>
            </Box>
        </>
    );
}

export default FlowchartDatatype;
