import Datatype from '@/components/Datatype';
import ExpandableText from '@/components/ExpandableText';
import { INodeDatatypeData } from '@/components/Flowchart/Flowchart.types';
import { CloseIcon } from '@chakra-ui/icons';
import { Box, Card, CardBody, IconButton, Text } from '@chakra-ui/react';
import { Node } from 'reactflow';
import { useGetStoreDatatype, useGetTaskDataByTaskDataIdentifier } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

function FlowchartSideMenuDatatype({
    selectedNode,
    onClose,
}: {
    selectedNode: Node<INodeDatatypeData>;
    onClose: () => void;
}) {
    const datatype = useGetStoreDatatype(selectedNode.data.datatypeId);
    const taskData = useGetTaskDataByTaskDataIdentifier(selectedNode.data.datatypeIdentifier);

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
                <Box width="100%" mb="2">
                    <Datatype
                        size="lg"
                        name={datatype?.name || ''}
                        datatypeTags={selectedNode.data.datatypeTags || []}
                        supportsJupyterNotebook={datatype?.groupAnalysis || false}
                        description=""
                    />
                    <ExpandableText
                        noOfLines={1}
                        showMoreColor="orange.300"
                        text={<Text fontSize="sm">{datatype?.desc || ''}</Text>}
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
                {taskData.map(({ datasetId, datatypeTags, datatypeId, subject, session, tags, taskDataIdentifier }) => (
                    <Card key={taskDataIdentifier}>
                        <CardBody>
                            {datasetId}
                            <AutocompleteSelectPlaygroundDatasetDisplay
                                datasetId={datasetId}
                                datatypeTags={datatypeTags}
                                datatypeId={datatypeId}
                                subject={subject}
                                session={session}
                                tags={tags}
                            />
                        </CardBody>
                    </Card>
                ))}
            </Box>
        </Box>
    );
}

export default FlowchartSideMenuDatatype;
