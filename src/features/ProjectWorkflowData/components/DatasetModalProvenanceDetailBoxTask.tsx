import ExpandableText from '@/components/ExpandableText';
import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Heading,
    Text,
} from '@chakra-ui/react';
import DisplayProvenanceAppConfigs from './DisplayProvenanceAppConfigs';

function DatasetModalProvenanceDetailBoxTask({ node }: { node: IProvTaskNode }) {
    const userFullName = node?.user?.fullname;
    const userEmail = node?.user?.email;

    return (
        <Box className="detail-box" borderColor="blue.500" key={node.idx}>
            <Heading mb="4px" size="sm" color="blue.500">
                App
            </Heading>
            <Box mt="8px">
                <Heading size="sm">{node.name}</Heading>
                <Text fontSize="xs">
                    {node.service} {node.serviceBranch}
                </Text>
            </Box>
            <Box mb="8px">
                <ExpandableText noOfLines={1} text={node.desc || ''} textProps={{ color: 'muted', fontSize: 'xs' }} />
            </Box>
            <Accordion allowToggle>
                <AccordionItem>
                    <h2>
                        <AccordionButton py="1">
                            <Box display="flex" flexDirection="column" alignItems="flex-start">
                                <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                    Configs
                                </Heading>
                                <Text fontSize="xs" textAlign="left">
                                    view the configs that were used to run this app
                                </Text>
                            </Box>
                            <AccordionIcon marginLeft="auto" />
                        </AccordionButton>
                    </h2>
                    <AccordionPanel p="0">
                        <Box p="4">
                            <DisplayProvenanceAppConfigs config={node._config} />
                        </Box>
                    </AccordionPanel>
                </AccordionItem>
            </Accordion>
            {userFullName && (
                <Text fontSize="xs" mt="2">
                    Run by {userFullName} {userEmail ? `<${userEmail}>` : ''}
                </Text>
            )}
        </Box>
    );
}

export default DatasetModalProvenanceDetailBoxTask;
