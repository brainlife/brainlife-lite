import {
    Card,
    Accordion,
    AccordionItem,
    AccordionButton,
    AccordionIcon,
    AccordionPanel,
    Box,
    Heading,
} from '@chakra-ui/react';
import DisplayAppConfigs from '../DisplayAppConfigs';
import DisplayAppInputsOutputs from '../DisplayAppInputsOutputs';
import { IRule } from '@/models/Pipeline.model';
import { INodeAppData } from './Flowchart.types';
import { Node } from 'reactflow';
import { useMemo } from 'react';
import { IApp } from '@/models/App.model';

function FlowchartSideMenuRuleConfigs({
    rule,
    app,
    selectedNode,
}: {
    rule: (IRule & { appRuleIdentifier: string }) | undefined;
    app: IApp | undefined;
    selectedNode: Node<INodeAppData>;
}) {
    const ruleAppWithUpdatedInputsOutputs = useMemo(() => {
        const newApp = { ...(app as IApp) };
        newApp.inputs = (newApp.inputs || []).map((input) => {
            const extraDatatypeTags = (rule?.extra_datatype_tags?.[input.id || ''] ?? []) as string[];
            return {
                ...input,
                datatype_tags: [...(input.datatype_tags || []), ...extraDatatypeTags],
            };
        });
        return newApp;
    }, [app, rule]);

    return (
        <Card variant="outline" my="0" mb="2" borderTop="0px" borderBottom="0px" p="2" borderRadius="md">
            <Box display="block">
                <Accordion allowMultiple>
                    <AccordionItem borderColor="transparent">
                        <h2>
                            <AccordionButton py="1">
                                <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                    Inputs & Outputs
                                </Heading>
                                <AccordionIcon marginLeft="auto" />
                            </AccordionButton>
                        </h2>
                        <AccordionPanel p="0" px="2">
                            <DisplayAppInputsOutputs rule={rule} app={ruleAppWithUpdatedInputsOutputs} />
                        </AccordionPanel>
                    </AccordionItem>
                    <AccordionItem>
                        <h2>
                            <AccordionButton py="1">
                                <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                    Rule Configs
                                </Heading>
                                <AccordionIcon marginLeft="auto" />
                            </AccordionButton>
                        </h2>
                        <AccordionPanel p="0" px="2">
                            <DisplayAppConfigs
                                showAdvanced={false}
                                newConfig={selectedNode?.data.config}
                                originalConfig={app?.config}
                            />
                        </AccordionPanel>
                    </AccordionItem>
                    <AccordionItem borderBottom="0px">
                        <AccordionButton py="1">
                            <Heading fontWeight="bold" fontSize="0.8rem" textTransform="uppercase">
                                Advanced Rule Configs
                            </Heading>
                            <AccordionIcon marginLeft="auto" />
                        </AccordionButton>
                        <AccordionPanel p="0" px="2">
                            <DisplayAppConfigs
                                showAdvanced={true}
                                newConfig={selectedNode.data.config}
                                originalConfig={app?.config}
                            />
                        </AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Box>
        </Card>
    );
}

export default FlowchartSideMenuRuleConfigs;
