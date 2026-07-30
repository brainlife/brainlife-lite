import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import { Box, TableCell, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { IRuleLogGroupWithId } from './SidePanelContentsRuleSummary';

function SidePanelContentsRuleSummaryWaitingRow({ group, rule }: { group: IRuleLogGroupWithId; rule: IRule }) {
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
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
        <TableRow sx={{ backgroundColor: 'secondary.light' }}>
            <TableCell sx={{ padding: '0px 10px' }}>
                <Typography variant="body2" sx={{ fontSize: '12px' }}>
                    {group.subSesId}
                </Typography>
            </TableCell>
            <TableCell sx={{ padding: '0px 10px' }} width="100%">
                <Box>
                    {missingInputs.map((input, inputIndex) => {
                        const datatype = datatypeMap?.get(getId(input.datatype) || '')?.datatype;
                        return (
                            <Box key={inputIndex} display="flex" alignItems="center">
                                <Typography variant="caption" sx={{ mr: 0.5, fontSize: '12px' }}>
                                    Missing:
                                </Typography>
                                <Datatype
                                    name={datatype?.name || ''}
                                    useShortName
                                    displayMode="single-line-all"
                                    supportsGroupAnalysis={!!datatype?.groupAnalysis}
                                    supportsValidation={!!datatype?.validator}
                                    datatypeTags={input.datatypeTags}
                                    annotations={[]}
                                />
                            </Box>
                        );
                    })}
                </Box>
            </TableCell>
        </TableRow>
    );
}

export default SidePanelContentsRuleSummaryWaitingRow;
