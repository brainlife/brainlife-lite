import Datatype from '@/components/Datatype';
import { INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import { CloseIcon } from '@chakra-ui/icons';
import { Box, Card, CardBody, IconButton, Text } from '@chakra-ui/react';
import { Node } from 'reactflow';
import {
    useGetStoreDatasetsByDataType,
    useGetStoreDatatype,
    useGetTaskDataByDataTypeIdentifier,
} from '../store/Playground.store';
import PlaygroundDatasetDisplay from './PlaygroundDatasetDisplay';
import { useMemo } from 'react';

function FlowchartSideMenuDatatype({
    selectedNode,
    onClose,
}: {
    selectedNode: Node<INodeDatatypeData>;
    onClose: () => void;
}) {
    console.log({ selectedNode });
    const datatype = useGetStoreDatatype(selectedNode.data.datatypeId);
    const taskData = useGetTaskDataByDataTypeIdentifier(
        selectedNode.data.datatypeId,
        selectedNode.data.datatypeTags || [],
        selectedNode.data.datatypeIdentifier,
        selectedNode.data.datatypeTagsPass
    );
    const datasets = useGetStoreDatasetsByDataType(
        selectedNode.data.datatypeId,
        selectedNode.data.datatypeTags || [],
        selectedNode.data.datatypeIdentifier,
        selectedNode.data.datatypeTagsPass
    );

    const datasetsMinusTaskData = useMemo(() => {
        return datasets.filter((d) => !taskData.some((t) => t.datasetId === d._id));
    }, [taskData, datasets]);

    return (
        <Box
            height="100vh"
            maxH="100vh"
            display="flex"
            flexDirection="column"
            p="4"
            overflowY="auto"
            className="flowchart-sidemenu-scrollbar"
        >
            <Box display="flex" justifyContent="space-between">
                <Box width="100%" mb="4">
                    <Datatype
                        size="lg"
                        name={datatype?.name || ''}
                        datatypeTags={selectedNode.data.datatypeTags || []}
                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                        validator={!!datatype?.validator || false}
                        description={datatype?.desc || ''}
                        descShowMoreProps={{
                            color: 'secondary.200',
                        }}
                        descTextProps={{
                            fontSize: 'sm',
                            color: 'white',
                            mt: '1',
                        }}
                    />
                </Box>
                <IconButton onClick={onClose} size="xs" colorScheme="red" aria-label="close">
                    <CloseIcon />
                </IconButton>
            </Box>
            <Box bgColor="white" color="black" borderRadius="md" p="4" flexGrow="1" mt="2">
                {taskData.length === 0 && datasets.length === 0 && (
                    <Text color="warning" size="sm">
                        No data
                    </Text>
                )}
                {taskData.length > 0 && (
                    <>
                        <Text my="2">Data used by Pipeline:</Text>
                        {taskData.map((taskData) => (
                            <Card mb="2" key={taskData.taskDataIdentifier}>
                                <CardBody px="4" py="2">
                                    <PlaygroundDatasetDisplay {...taskData} />
                                </CardBody>
                            </Card>
                        ))}
                    </>
                )}
                {datasetsMinusTaskData.length > 0 && (
                    <>
                        <Text my="2">Data in project (unused by pipeline):</Text>
                        {datasetsMinusTaskData.map((dataset) => (
                            <Card mb="2" key={dataset._id}>
                                <CardBody px="4" py="2">
                                    <PlaygroundDatasetDisplay
                                        subject={dataset.meta?.subject}
                                        session={dataset.meta?.session}
                                        datatypeId={dataset.datatype?._id || ''}
                                        datasetId={dataset._id}
                                        tags={dataset.tags}
                                        datatypeTags={dataset.datatype_tags?.sort()}
                                    />
                                </CardBody>
                            </Card>
                        ))}
                    </>
                )}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuDatatype;
