import Datatype from '@/components/Datatype';
import DatatypeChip from '@/components/DatatypeChips';
import { IApp, IDataType } from '@/models/App.model';
import {
    Box,
    Card,
    CardContent,
    CardHeader,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormLabel,
    TextField,
    Typography,
} from '@mui/material';
import { FormikHelpers } from 'formik';
import { IRuleModalConfigureState, IRuleOutputControl } from './AddRuleModal.types';

function AddRuleModalConfigureRuleFormComponentsOutputsMui({
    outputs,
    setFieldValue,
}: {
    outputs: { value: IRuleOutputControl; output: IApp['outputs'][0] }[];
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
}) {
    console.log({ outputs });
    return (
        <Box sx={{ height: '100%', overflowY: 'auto', px: 2, mt: 4 }}>
            {outputs.length === 0 && <Typography color="warning.main">This app has no outputs</Typography>}
            {outputs.map(({ output, value }, index) => {
                const datatype = output.datatype as IDataType;

                return (
                    <Card
                        key={output.id}
                        variant="elevation"
                        sx={{ borderTop: '4px solid', borderTopColor: 'primary.light', mx: 1, marginBottom: '2rem' }}
                    >
                        <CardHeader
                            sx={{ padding: '0.5rem 1rem' }}
                            title={
                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <Datatype
                                            name={datatype.name || ''}
                                            useShortName
                                            size="lg"
                                            displayMode="multi-line"
                                            datatypeTags={output.datatype_tags ?? []}
                                            annotations={[]}
                                        />
                                        {value.outputTagsToAdd.map((tag) => (
                                            <DatatypeChip
                                                key={tag}
                                                textContent={tag}
                                                displayMode="single-line-ellipses"
                                                variant="outlined"
                                                datatypeTagStyles={{
                                                    fontSize: 14,
                                                    height: 22,
                                                    padding: 2,
                                                    margin: 2,
                                                }}
                                                onDelete={(text) => {
                                                    if (!output.id) return;
                                                    const newVal = value.outputTagsToAdd.filter((t) => t !== text);
                                                    setFieldValue(
                                                        `ruleOutputSettings.${index}.value.outputTagsToAdd`,
                                                        newVal
                                                    );
                                                }}
                                            />
                                        ))}
                                    </Box>
                                </Box>
                            }
                        />
                        <CardContent sx={{ padding: '0 1rem' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Box sx={{ display: 'flex' }}>
                                    <FormControl sx={{ my: 2 }}>
                                        <FormControlLabel
                                            slotProps={{ typography: { variant: 'body2' } }}
                                            control={
                                                <Checkbox
                                                    size="small"
                                                    checked={value.includeOutput}
                                                    onChange={() => {
                                                        if (!output.id) return;
                                                        const newVal = !value.includeOutput;
                                                        setFieldValue(
                                                            `ruleOutputSettings.${index}.value.includeOutput`,
                                                            newVal
                                                        );
                                                    }}
                                                />
                                            }
                                            label="Use this output"
                                        />
                                    </FormControl>
                                </Box>

                                {value.includeOutput && (
                                    <Box sx={{ my: 1, width: '100%' }}>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <FormControl sx={{ my: 2, flex: 1 }}>
                                                <FormLabel>
                                                    <Typography variant="subtitle2">Annotations</Typography>
                                                </FormLabel>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                    Annotate the outputted data
                                                </Typography>
                                                <TextField
                                                    size="small"
                                                    placeholder="Add new tag"
                                                    onKeyPress={(e) => {
                                                        if (e.key === 'Enter') {
                                                            const newVal = (e.target as HTMLInputElement).value;
                                                            if (!output.id || !newVal) return;
                                                            if (value.outputTagsToAdd.includes(newVal)) return;
                                                            setFieldValue(
                                                                `ruleOutputSettings.${index}.value.outputTagsToAdd`,
                                                                [...value.outputTagsToAdd, newVal]
                                                            );
                                                            (e.target as HTMLInputElement).value = '';
                                                        }
                                                    }}
                                                />
                                            </FormControl>

                                            <FormControl sx={{ my: 2, flex: 1 }}>
                                                <FormLabel>
                                                    <Typography variant="subtitle2">Add Description</Typography>
                                                </FormLabel>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                    Add a description to the output
                                                </Typography>
                                                <TextField
                                                    size="small"
                                                    multiline
                                                    rows={2}
                                                    value={value.description}
                                                    onChange={(e) => {
                                                        if (!output.id) return;
                                                        setFieldValue(
                                                            `ruleOutputSettings.${index}.value.description`,
                                                            e.target.value
                                                        );
                                                    }}
                                                />
                                            </FormControl>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                );
            })}
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsOutputsMui;
