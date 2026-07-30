import Datatype from '@/components/Datatype';
import DatatypeChip from '@/components/DatatypeChips';
import { IDataType } from '@/models/App.model';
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
import { FormikProps } from 'formik';
import { IRuleModalConfigureState } from './AddRuleModal.types';

function AddRuleModalConfigureOutputs({ values, setFieldValue }: FormikProps<IRuleModalConfigureState>) {
    return (
        <Box>
            {values.ruleOutputSettings.length === 0 && (
                <Typography color="warning.main">This app has no outputs</Typography>
            )}
            {values.ruleOutputSettings.map(({ output, value }, index) => {
                const datatype = output.datatype as IDataType;

                return (
                    <Card
                        key={output.id}
                        variant="elevation"
                        sx={{
                            borderTop: '4px solid',
                            borderTopColor: 'primary.light',
                            mx: 1,
                            marginBottom: '2rem',
                        }}
                    >
                        <CardHeader
                            sx={{ padding: '1rem 1rem 0 1rem' }}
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
                        <CardContent sx={{ padding: '0 1rem 0 1rem !important' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Box sx={{ display: 'flex' }}>
                                    <FormControl sx={{ mt: 2 }}>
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
                                            label="Submit the app if this output data does not exist"
                                        />
                                    </FormControl>
                                </Box>

                                {value.includeOutput && (
                                    <Box sx={{ width: '100%' }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                                            <FormControl sx={{ mt: 1, flex: 1, width: ['100%', '50%'] }}>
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

                                            <FormControl sx={{ mt: 1, flex: 1, width: ['100%', '50%'] }}>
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

export default AddRuleModalConfigureOutputs;
