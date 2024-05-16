import { Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { useStore } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import { stringToColor } from '../Datatype';
import FlowchartDatatypeNodeDatatypeTags from './FlowchartDatatypeNodeDatatypeTags';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING_HALF,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    ZOOM_THRESHOLD,
    getWidth,
} from './utils';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartDatatype(props: IDataType & { styleProps?: React.CSSProperties }) {
    const { styleProps = {}, ...datatype } = props;
    console.log('render datatype');
    const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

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
                    borderTop: '6px solid',
                    borderColor: stringToColor(datatype.name),
                    ...styleProps,
                }}
                className="datatype-node-container"
            >
                <Text noOfLines={2} fontSize={showZoomedOutView ? 'lg' : '8px'}>
                    {datatype.name}
                </Text>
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
