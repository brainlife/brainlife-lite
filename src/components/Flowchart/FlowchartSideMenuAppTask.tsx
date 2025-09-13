import { ITask } from '@/models/Instance.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    Heading,
    Icon,
    Tab,
    TabList,
    Tabs,
    Text,
} from '@chakra-ui/react';
import { File } from 'lucide-react';
import { useState } from 'react';
import DisplayTaskFiles from '../TaskFiles/DisplayTaskFiles';
import TaskStatusChakra from '../TaskStatusChakra';
import FlowchartSideMenuAppInputs from './FlowchartSideMenuAppInputs';
import FlowchartSideMenuAppOutputs from './FlowchartSideMenuAppOutputs';

function FlowchartSideMenuAppTask(task: ITask) {
    const [tabIndex, setTabIndex] = useState(0);

    const inputs = task.config?._inputs || [];
    const outputs = task.config?._outputs || [];

    return (
        <>
            <Box mb="2">
                <TaskStatusChakra
                    size="md"
                    showDetails={true}
                    boxProps={{ padding: '0.5rem' }}
                    textProps={{ wordBreak: 'break-all', whiteSpace: 'wrap' }}
                    task={task}
                    showActions
                />
            </Box>

            <Card variant="outline" my="0" mb="2" borderTop="0px" borderBottom="0px">
                <Box display="block">
                    <Accordion allowMultiple>
                        <AccordionItem>
                            <h2>
                                <AccordionButton py="1">
                                    <Icon mr="2">
                                        <File />
                                    </Icon>
                                    <Box display="flex" flexDirection="column" alignItems="flex-start">
                                        <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                            Files / Logs
                                        </Heading>
                                        <Text fontSize="xs" textAlign="left">
                                            view or download the output files generated
                                        </Text>
                                    </Box>
                                    <AccordionIcon marginLeft="auto" />
                                </AccordionButton>
                            </h2>
                            <AccordionPanel p="0" px="2">
                                <DisplayTaskFiles taskId={task?._id} />
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>
                </Box>
            </Card>
            <Tabs
                index={tabIndex}
                onChange={setTabIndex}
                colorScheme="primary"
                variant="solid-rounded"
                isFitted
                size="sm"
                my="4"
            >
                <TabList color="primary" mb="2">
                    <Tab _hover={{ backgroundColor: 'primary.100' }}>Inputs</Tab>
                    <Tab _hover={{ backgroundColor: 'primary.100' }}>Outputs</Tab>
                </TabList>
            </Tabs>

            {tabIndex === 0 ? (
                <Box>
                    {inputs.length == 0 && <Text color="warning">No inputs</Text>}
                    {inputs.map((input) => (
                        <FlowchartSideMenuAppInputs key={input.id} taskInput={input} />
                    ))}
                </Box>
            ) : (
                <Box>
                    {outputs.length == 0 && <Text color="warning">No outputs</Text>}
                    {outputs.map((output, index) => (
                        <FlowchartSideMenuAppOutputs key={index} taskId={task?._id as string} taskOutput={output} />
                    ))}
                </Box>
            )}
        </>
    );
}

export default FlowchartSideMenuAppTask;
