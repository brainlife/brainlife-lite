import { IApp } from '@/models/App.model';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import { Card, CardBody, CardHeader, Heading, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import DatatypeFromStore from '../DatatypeFromStore';
import { IRuleLogGroupWithId } from './FlowchartSideMenuRuleSummary';

function FlowchartSideMenuRuleSummaryWaitingGroups({
    group,
    rule,
}: {
    group: IRuleLogGroupWithId;
    rule: IProjectPipelineRule;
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
        <Card p="0">
            <CardHeader p="2" pb="0">
                <Heading fontSize="12px">{group.groupId}</Heading>
            </CardHeader>
            <CardBody p="2" pt="0">
                <Text fontSize="12px">Missing Inputs:</Text>
                {missingInputs.map((input, index) => (
                    <DatatypeFromStore
                        key={index}
                        datatypeId={input.datatype as string}
                        datatypeTags={input.datatypeTags}
                        size="xs"
                    />
                ))}
            </CardBody>
        </Card>
    );
}

export default FlowchartSideMenuRuleSummaryWaitingGroups;
