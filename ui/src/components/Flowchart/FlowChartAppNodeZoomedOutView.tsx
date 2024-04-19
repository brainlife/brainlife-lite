import { Avatar, Box, Button, Heading } from '@chakra-ui/react';
import { useMemo } from 'react';
import { IApp } from '../../hooks/useGetPipelines';
import DonutChart, { IDonutChartSegment } from '../DonutChart';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_PADDING_HALF,
    FlowchartNodeType,
    getHeight,
    getWidth,
} from './utils';
import { Edit } from 'lucide-react';

const WIDTH = getWidth(FlowchartNodeType.AppNode);

function FlowchartAppNodeZoomedOutView(props: IApp) {
    const { name, stats, avatar } = props;

    const height = useMemo(() => {
        return getHeight(FlowchartNodeType.AppNode, props);
    }, [props]);

    const segments: IDonutChartSegment[] = useMemo(() => {
        const statsAsList: IDonutChartSegment[] = [];
        const jobCounts = stats?.serviceinfo?.counts;
        if (jobCounts?.requested) {
            statsAsList.push({
                label: 'Jobs Requested',
                value: jobCounts?.requested || 0,
                color: '#50bfff',
            });
        }
        if (jobCounts?.running) {
            statsAsList.push({
                label: 'Jobs Running',
                value: jobCounts?.running || 0,
                color: '#007bff',
            });
        }
        if (jobCounts?.failed) {
            statsAsList.push({
                label: 'Jobs Failed',
                value: jobCounts?.failed || 0,
                color: '#dc3545',
            });
        }
        if (jobCounts?.finished) {
            statsAsList.push({
                label: 'Jobs Finished',
                value: jobCounts?.finished || 0,
                color: '#28a745',
            });
        }
        if (jobCounts?.removed) {
            statsAsList.push({
                label: 'Jobs Stopped',
                value: jobCounts?.removed || 0,
                color: '#ffa200',
            });
        }
        if (jobCounts?.stop_requested) {
            statsAsList.push({
                label: 'Jobs Stopped',
                value: jobCounts?.stop_requested || 0,
                color: '#f01fff',
            });
        }

        if (statsAsList.length === 0) {
            statsAsList.push({
                label: 'Jobs',
                value: 0,
                color: 'orange',
            });
        }
        return statsAsList;
    }, [stats?.serviceinfo?.counts]);

    return (
        <>
            <Box
                paddingX={`${DATATYPE_NODE_PADDING + DATATYPE_NODE_PADDING_HALF}px`}
                paddingY={`${DATATYPE_NODE_PADDING_HALF}px`}
                width={`${WIDTH}px`}
                height={`${height}px`}
                className="app-node-container"
            >
                <Box height={`${DATATYPE_NODE_HEIGHT}px`} display="flex" justifyContent="space-between">
                    <Box>
                        <Heading size="xl" noOfLines={2}>
                            {name}
                        </Heading>
                    </Box>
                </Box>
                <Box
                    height={`${DATATYPE_NODE_HEIGHT * 3}px`}
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                >
                    <DonutChart
                        width={`${DATATYPE_NODE_HEIGHT * 3}px`}
                        height={`${DATATYPE_NODE_HEIGHT * 3}px`}
                        segments={segments}
                    />
                    <Avatar mb="2px" ml="2px" position="absolute" w="100px" h="100px" src={avatar} />
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNodeZoomedOutView;
