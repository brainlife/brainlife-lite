import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { Box, Td, Text, Tooltip, Tr } from '@chakra-ui/react';
import { useMemo } from 'react';
import DatatypeFromStoreChakra from '../DatatypeFromStoreChakra';
import { IRuleLogGroupWithId } from './FlowchartSideMenuRuleDisplaySummary';

function FlowchartSideMenuRuleSummaryWaitingGroups({
    group,
    rule,
    index,
}: {
    index: number;
    group: IRuleLogGroupWithId;
    rule: IRule;
}) {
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
        <Tooltip label="This subject/session still needs some input data before it can run" placement="top">
            <Tr bgColor="primary.50">
                <Td width="50px">{index}</Td>
                <Td>{group.groupId}</Td>
                <Td>
                    <Box>
                        {missingInputs.map((input, index) => (
                            <Box key={index} display="flex" alignItems="center">
                                <Text fontSize="12px" mr="2px">
                                    Missing Input:
                                </Text>
                                <DatatypeFromStoreChakra
                                    datatypeId={input.datatype as string}
                                    datatypeTags={input.datatypeTags}
                                    size="xs"
                                />
                            </Box>
                        ))}
                    </Box>
                </Td>
            </Tr>
        </Tooltip>
    );
}

export default FlowchartSideMenuRuleSummaryWaitingGroups;
