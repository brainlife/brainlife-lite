import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { Box, Card, CardBody, CardHeader, Heading, Icon, Text, Tooltip } from '@chakra-ui/react';
import { useMemo } from 'react';
import DatatypeFromStore from '../DatatypeFromStore';
import { IRuleLogGroupWithId } from './FlowchartSideMenuRuleDisplaySummary';
import { HelpCircle } from 'lucide-react';

function FlowchartSideMenuRuleSummaryWaitingGroups({ group, rule }: { group: IRuleLogGroupWithId; rule: IRule }) {
    console.log({ group });
    const missingInputs = useMemo(() => {
        return (group.missingDataForInputIds || [])
            .map((inputId) => {
                const foundInput = (rule.app as IApp).inputs.find((input) => input.id === inputId);
                if (!foundInput) return undefined;

                const extraDatatypeTags = (rule?.extra_datatype_tags?.[foundInput.id || ''] ?? []) as string[];

                return {
                    datatype: foundInput.datatype,
                    datatypeTags: [...(foundInput.datatype_tags || []), ...extraDatatypeTags],
                };
            })
            .filter((x) => x !== undefined);
    }, [group.missingDataForInputIds, rule.app, rule?.extra_datatype_tags]);

    return (
        <Card p="0" h="100%">
            <CardHeader p="2" pb="0">
                <Box display="flex" alignItems="center">
                    <Tooltip label="This subject/session still needs some input data before it can run">
                        <Icon fontSize="14px" mr="1">
                            <HelpCircle />
                        </Icon>
                    </Tooltip>
                    <Heading fontSize="12px">{group.groupId}</Heading>
                </Box>
            </CardHeader>
            <CardBody p="2" pt="0">
                {missingInputs.map((input, index) => (
                    <Box key={index} display="flex" alignItems="center">
                        <Text fontSize="12px" mr="2px">
                            Missing Input:
                        </Text>
                        <DatatypeFromStore
                            datatypeId={input.datatype as string}
                            datatypeTags={input.datatypeTags}
                            size="xs"
                        />
                    </Box>
                ))}
            </CardBody>
        </Card>
    );
}

export default FlowchartSideMenuRuleSummaryWaitingGroups;
