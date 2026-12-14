import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/domains/rule/Rule.model';
import { IAppWithInputOutputDatatypes } from '@/domains/app/App.model';
import { Box, Typography } from '@mui/material';

function RuleInputsOutputs({
    rule,
    app,
}: {
    rule: IRuleWithPopulatedAppAndInputOutputDatatypes | undefined;
    app: IAppWithInputOutputDatatypes | undefined | null;
}) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: 4 }}>
            <Box>
                <Typography variant="caption">Inputs</Typography>
                <Box>
                    {(app?.inputs ?? []).length === 0 && (
                        <Typography variant="body2" color="warning">
                            No inputs
                        </Typography>
                    )}
                    {(app?.inputs ?? [])
                        .sort((a, b) => {
                            const datatypeA = a.datatype?.name?.localeCompare(b.datatype?.name || '') || 0;
                            return datatypeA === 0 ? a.id?.localeCompare(b.id || '') || 0 : datatypeA;
                        })
                        .filter((input) => {
                            const isSkipped = !!rule && rule?.input_selection?.[input?.id || ''] === 'ignore';
                            return !isSkipped;
                        })
                        .map((input) => {
                            const inputAnnotations = rule?.input_tags?.[input?.id || ''] || [];
                            const extraDatatypeTags = rule?.extra_datatype_tags?.[input?.id || ''] || [];
                            return (
                                <Box key={input.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="caption">{input.id}</Typography>
                                    <DatatypeNext
                                        size="sm"
                                        datatypeTags={[...(input.datatype_tags ?? []), ...extraDatatypeTags]}
                                        name={(input.datatype as IDataType)?.name || ''}
                                        useShortName
                                        annotations={inputAnnotations}
                                    />
                                </Box>
                            );
                        })}
                </Box>
            </Box>
            <Box>
                <Typography variant="caption">Outputs</Typography>
                <Box>
                    {(app?.outputs ?? []).length === 0 && (
                        <Typography variant="body2" color="warning">
                            No outputs
                        </Typography>
                    )}
                </Box>
                {app?.outputs
                    .sort((a, b) => {
                        const datatypeA = a.datatype?.name?.localeCompare(b.datatype?.name || '') || 0;
                        return datatypeA === 0 ? a.id?.localeCompare(b.id || '') || 0 : datatypeA;
                    })
                    .filter((output) => {
                        const isSkipped = !!rule && !rule?.archive?.[output?.id || '']?.do;
                        return !isSkipped;
                    })
                    .map((output) => {
                        const outputTags = rule?.output_tags?.[output?.id || ''] || [];

                        return (
                            <Box key={output.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Typography variant="caption">{output.id}</Typography>
                                <DatatypeNext
                                    size="sm"
                                    datatypeTags={output.datatype_tags || []}
                                    datatypeTagsPassInputId={output.datatype_tags_pass || undefined}
                                    name={(output.datatype as IDataType)?.name || ''}
                                    useShortName
                                    annotations={outputTags}
                                />
                            </Box>
                        );
                    })}
            </Box>
        </Box>
    );
}

export default RuleInputsOutputs;
