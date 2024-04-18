import { Box, Heading } from '@chakra-ui/react';
import { useMemo } from 'react';
import { IDataType } from '../../hooks/useGetDataTypes';
import { stringToColor } from '../Datatype';
import FlowchartDatatypeNodeDatatypeTags from './FlowchartDatatypeNodeDatatypeTags';
import { DATATYPE_NODE_HEIGHT, DATATYPE_NODE_WIDTH } from './utils';

function FlowchartDatatype({ name, datatype_tags = [] }: IDataType) {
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
                <Heading noOfLines={1} textAlign="center" size="xs">
                    {name}
                </Heading>
                <Box overflowY="auto" style={{ height: DATATYPE_NODE_HEIGHT - 30 }} color={computedColor}>
                    <FlowchartDatatypeNodeDatatypeTags datatypeTags={datatype_tags} />
                </Box>
            </Box>
        </>
    );
}

export default FlowchartDatatype;
