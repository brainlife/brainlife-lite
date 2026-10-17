import Datatype from '@/components/Datatype';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IRuleLogGroup } from '@/hooks/useGetRuleLog';
import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import { Box, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

function PipelineAppNodeModalSummaryWaiting({ groups, rule }: { groups: IRuleLogGroup[]; rule: IRule }) {
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());

    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
                Inputs that are required in order to process the data with this app. (Note: If the input data are coming
                from another app that is currently processing, this app will automatically run once that app has
                completed successfully.)
            </Typography>
            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                <Table size="small">
                    <TableBody>
                        {groups.map((group) => {
                            const missingInputs = (group.missingDataForInputIds || []).flatMap((inputId) => {
                                const foundInput = (rule.app as IApp).inputs.find((input) => input.id === inputId);
                                if (!foundInput) return [];

                                const extraDatatypeTags = (rule?.extra_datatype_tags?.[foundInput.id || ''] ??
                                    []) as string[];

                                return [
                                    {
                                        datatype: foundInput.datatype,
                                        datatypeTags: [...(foundInput.datatype_tags || []), ...extraDatatypeTags],
                                    },
                                ];
                            });

                            return (
                                <TableRow
                                    key={group.subSesId}
                                    sx={[
                                        { backgroundColor: 'secondary.light' },
                                        (theme) =>
                                            theme.applyStyles('dark', {
                                                color: 'secondary.contrastText',
                                                '& .MuiTableCell-root': { color: 'secondary.contrastText' },
                                            }),
                                    ]}
                                >
                                    <TableCell>{group.subSesId}</TableCell>
                                    <TableCell width="100%">
                                        <Box>
                                            {missingInputs.map((input, inputIndex) => {
                                                const datatype = datatypeMap?.get(
                                                    getId(input.datatype) || ''
                                                )?.datatype;
                                                return (
                                                    <Box key={inputIndex} display="flex" alignItems="center">
                                                        <Typography variant="body2" sx={{ mr: 0.5 }}>
                                                            Missing:
                                                        </Typography>
                                                        <Datatype
                                                            name={datatype?.name || ''}
                                                            useShortName
                                                            displayMode="single-line-all"
                                                            size="md"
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
                        })}
                        {groups.length === 0 && (
                            <TableRow>
                                <TableCell sx={{ py: 1, px: 0 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        No subjects
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default PipelineAppNodeModalSummaryWaiting;
