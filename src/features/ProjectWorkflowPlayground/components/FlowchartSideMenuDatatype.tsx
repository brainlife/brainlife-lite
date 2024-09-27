import Datatype from '@/components/Datatype';
import { INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import { CloseIcon } from '@chakra-ui/icons';
import { Box, Card, CardBody, IconButton, Text } from '@chakra-ui/react';
import { Node } from 'reactflow';
import {
    useGetStoreDatasetsByDataTypeIdentifier,
    useGetStoreDatatype,
    useGetTaskDataByDataTypeIdentifier,
} from '../store/Playground.store';
import PlaygroundDatasetDisplay from './PlaygroundDatasetDisplay';

function FlowchartSideMenuDatatype({
    selectedNode,
    onClose,
}: {
    selectedNode: Node<INodeDatatypeData>;
    onClose: () => void;
}) {
    const datatype = useGetStoreDatatype(selectedNode.data.datatypeId);
    const taskData = useGetTaskDataByDataTypeIdentifier(selectedNode.data.datatypeIdentifier);

    const datasets = useGetStoreDatasetsByDataTypeIdentifier(
        selectedNode.data.datatypeId,
        selectedNode.data.datatypeTags || []
    );

    console.log({ datasets });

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
                {taskData.length === 0 && (
                    <Text color="warning" size="sm">
                        No data
                    </Text>
                )}
                {taskData.map((taskData) => (
                    <Card mb="2" key={taskData.taskDataIdentifier}>
                        <CardBody px="4" py="2">
                            <PlaygroundDatasetDisplay {...taskData} />
                        </CardBody>
                    </Card>
                ))}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuDatatype;
