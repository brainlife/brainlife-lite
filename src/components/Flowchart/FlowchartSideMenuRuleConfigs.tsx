import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    Heading,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import DisplayAppConfigsChakra from '../DisplayAppConfigsChakra';
import DisplayAppInputsOutputs from '../DisplayAppInputsOutputs';

function FlowchartSideMenuRuleConfigs({
    rule,
    app,
}: {
    rule: (IRule & { appRuleIdentifier: string }) | undefined;
    app: IApp | undefined;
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
                <Accordion allowMultiple defaultIndex={[0]}>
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
                            <DisplayAppConfigsChakra
                                showAdvanced={false}
                                newConfig={rule?.config}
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
                            <DisplayAppConfigsChakra
                                showAdvanced={true}
                                newConfig={rule?.config}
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
