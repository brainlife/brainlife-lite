import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { Box, Typography } from '@mui/material';

function SidePanelContentsRuleInputsOutputs({ rule, app }: { rule: IRule | undefined; app: IApp | undefined }) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: 4 }}>
            <Box>
                <Typography variant="body2">Inputs</Typography>
                <Box>
                    {(app?.inputs ?? []).length === 0 && (
                        <Typography variant="body2" color="warning">
                            No inputs
                        </Typography>
                    )}
                    {app?.inputs
                        ?.sort((a, b) => {
                            const isSkippedA = !!rule && rule?.input_selection?.[a?.id || ''] === 'ignore';
                            const isSkippedB = !!rule && rule?.input_selection?.[b?.id || ''] === 'ignore';
                            return isSkippedA ? 1 : isSkippedB ? -1 : 0;
                        })
                        .map((input) => {
                            const isSkipped = !!rule && rule?.input_selection?.[input?.id || ''] === 'ignore';
                            const inputAnnotations = rule?.input_tags?.[input?.id || ''] || [];
                            const extraDatatypeTags = rule?.extra_datatype_tags?.[input?.id || ''] || [];
                            return (
                                <Datatype
                                    key={input.id}
                                    ignored={isSkipped}
                                    size="md"
                                    datatypeTags={[...(input.datatype_tags ?? []), ...extraDatatypeTags]}
                                    name={(input.datatype as IDataType)?.name || ''}
                                    useShortName
                                    displayMode="single-line-all"
                                    annotations={inputAnnotations}
                                />
                            );
                        })}
                </Box>
            </Box>
            <Box>
                <Typography variant="body2">Outputs</Typography>
                <Box>
                    {(app?.outputs ?? []).length === 0 && (
                        <Typography variant="body2" color="warning">
                            No outputs
                        </Typography>
                    )}
                </Box>
                {app?.outputs
                    ?.sort((a, b) => {
                        const isSkippedA = !!rule && !rule?.archive?.[a?.id || '']?.do;
                        const isSkippedB = !!rule && !rule?.archive?.[b?.id || '']?.do;
                        return isSkippedA ? 1 : isSkippedB ? -1 : 0;
                    })
                    .map((output) => {
                        const isSkipped = !!rule && !rule?.archive?.[output?.id || '']?.do;
                        const outputTags = rule?.output_tags?.[output?.id || ''] || [];

                        return (
                            <Datatype
                                key={output.id}
                                size="md"
                                datatypeTags={output.datatype_tags || []}
                                datatypesPass={output.datatype_tags_pass || undefined}
                                ignored={isSkipped}
                                name={(output.datatype as IDataType)?.name || ''}
                                useShortName
                                displayMode="single-line-all"
                                annotations={outputTags}
                            />
                        );
                    })}
            </Box>
        </Box>
    );
}

export default SidePanelContentsRuleInputsOutputs;
