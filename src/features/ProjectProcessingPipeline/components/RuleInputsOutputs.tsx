import DatatypeNext from '@/components/DatatypeNext';
import { IAppWithInputOutputDatatypes, IDataType } from '@/models/App.model';
import { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/models/Pipeline.model';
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
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                                        {input.id}
                                    </Typography>
                                    <DatatypeNext
                                        key={input.id}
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
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Typography variant="body2" sx={{ fontSize: '10px' }}>
                                    {output.id}
                                </Typography>
                                <DatatypeNext
                                    key={output.id}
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
