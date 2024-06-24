import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Alert,
    AlertIcon,
    Box,
    Checkbox,
    Heading,
    Text,
} from '@chakra-ui/react';
import { IProject } from '../../models/Project.model';
import Markdown from '../../components/Markdown/Markdown';

function ProjectAgreements({ agreements = [] }: { agreements: IProject['agreements'] }) {
    return (
        <Box>
            {agreements.map((agreement) => (
                <Alert p="0" mb="2" borderRadius="sm" status="info">
                    <Accordion borderColor="transparent" allowMultiple defaultIndex={[0, 2]} w="100%">
                        <AccordionItem>
                            <AccordionButton py={3}>
                                <Text display="flex" flexGrow={1} textAlign="left" size="sm">
                                    <AlertIcon />
                                    You must consent to the following agreement before accessing data on this project
                                </Text>
                                <AccordionIcon />
                            </AccordionButton>
                            <AccordionPanel>
                                <Box>
                                    <Box>
                                        <Markdown markdown={agreement?.agreement} />
                                    </Box>
                                    <Checkbox borderColor="white" mt="2">
                                        I agree
                                    </Checkbox>
                                </Box>
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>
                </Alert>
            ))}
        </Box>
    );
}

export default ProjectAgreements;
