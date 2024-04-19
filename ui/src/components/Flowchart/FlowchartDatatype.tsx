import { Box, Heading } from '@chakra-ui/react';
import { useMemo } from 'react';
import { IDataType } from '../../hooks/useGetDataTypes';
import { stringToColor } from '../Datatype';
import FlowchartDatatypeNodeDatatypeTags from './FlowchartDatatypeNodeDatatypeTags';
import { DATATYPE_NODE_HEIGHT, DATATYPE_NODE_PADDING_HALF, DATATYPE_NODE_WIDTH } from './utils';
import { useStore } from 'reactflow';

function FlowchartDatatype(props: IDataType & { styleProps?: React.CSSProperties }) {
    const { styleProps = {}, ...datatype } = props;
    const showZoomedOutView = useStore((s) => s.transform[2] < 0.55);

    const computedColor = useMemo(() => {
        return stringToColor(datatype.name);
    }, [datatype.name]);

    return (
        <>
            <Box
                style={{
                    height: DATATYPE_NODE_HEIGHT,
                    width: DATATYPE_NODE_WIDTH,
                    padding: DATATYPE_NODE_PADDING_HALF,
                    ...styleProps,
                }}
                className="datatype-node-container"
            >
                <Heading noOfLines={showZoomedOutView ? 2 : 1} size={showZoomedOutView ? 'lg' : 'sm'}>
                    {datatype.name}
                </Heading>
                <Box
                    display={showZoomedOutView ? 'none' : 'block'}
                    overflowY="auto"
                    style={{ height: `${DATATYPE_NODE_HEIGHT - 40}px` }}
                    color={computedColor}
                >
                    <FlowchartDatatypeNodeDatatypeTags datatypeTags={datatype.datatype_tags || []} />
                </Box>
            </Box>
        </>
    );
}

export default FlowchartDatatype;
