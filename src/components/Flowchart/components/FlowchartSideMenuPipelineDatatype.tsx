import Datatype from '@/components/Datatype';
import { INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import { CloseIcon } from '@chakra-ui/icons';
import { IconButton, Input, Card, CardBody, Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { Node } from 'reactflow';
import FlowchartDatasetDisplay from './FlowchartDatasetDisplay';
import {
    useGetStoreDatatype,
    useGetTaskDataByDataType,
    useGetStoreDatasetsByDataType,
} from '@/components/Flowchart/store/Flowchart.store.getters';

function FlowchartSideMenuPipelineDatatype({
    selectedNode,
    onClose,
}: {
    selectedNode: Node<INodeDatatypeData>;
    onClose: () => void;
}) {
    const datatype = useGetStoreDatatype(selectedNode.data.datatypeId);
    const taskData = useGetTaskDataByDataType(
        selectedNode.data.datatypeId,
        selectedNode.data.datatypeTags || [],
        selectedNode.data.datatypeIdentifier,
        selectedNode.data.datatypeTagsPass
    );
    const datasets = useGetStoreDatasetsByDataType(selectedNode.data.datatypeId, selectedNode.data.datatypeTags || []);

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
            pt="0"
            overflowY="auto"
            className="flowchart-sidemenu-scrollbar"
        >
            <Box
                pt="4"
                display="flex"
                justifyContent="space-between"
                position="sticky"
                top="0"
                zIndex={999}
                bgColor="gray.600"
            >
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
            <Box bgColor="white" color="black" borderRadius="sm" p="4" flexGrow="1" mt="2">
                <Input placeholder="search subjects..." />
                {taskData.length === 0 && datasets.length === 0 && (
                    <Text color="warning" size="sm">
                        No data
                    </Text>
                )}
                {taskData.length > 0 && (
                    <>
                        <Text my="2">Data processed in Pipeline:</Text>
                        {taskData.map((taskData) => (
                            <Card mb="2" key={taskData.taskDataId}>
                                <CardBody px="4" py="2">
                                    <FlowchartDatasetDisplay {...taskData} />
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
                                    <FlowchartDatasetDisplay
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

export default FlowchartSideMenuPipelineDatatype;
