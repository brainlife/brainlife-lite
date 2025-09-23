import Datatype from '@/components/Datatype';
import DatatypeChip from '@/components/DatatypeChips';
import FilteredSubjectSessionByInputDisplayTable from '@/components/FilteredSubjectSessionByInputDisplayTable';
import ResolveAmbiguousCasesInputAnnotationFilter from '@/features/ProjectProcesses/components/ResolveAmbiguousCasesInputAnnotationFilter';
import ResolveAmbiguousCasesInputDatatypeTagFilter from '@/features/ProjectProcesses/components/ResolveAmbiguousCasesInputDatatypeTagFilter';
import { IApp, IDataType } from '@/models/App.model';
import {
    Box,
    Card,
    CardContent,
    CardHeader,
    Checkbox,
    FormControl,
    FormControlLabel,
    TextField,
    Typography,
} from '@mui/material';
import { FormikHelpers } from 'formik';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState } from './AddRuleModal.types';

function AddRuleModalConfigureInput({
    input,
    value,
    setFieldValue,
    index,
    globalSessionFilter,
    globalSubjectFilter,
}: {
    input: IApp['inputs'][0];
    value: IRuleInputControl;
    index: number;
    globalSessionFilter: string | undefined;
    globalSubjectFilter: string | undefined;
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
}) {
    const datatype = input.datatype as IDataType;
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <Card
            variant="elevation"
            sx={{ borderTop: '4px solid', borderTopColor: 'primary.light', marginBottom: '2rem' }}
        >
            <CardHeader
                sx={{ padding: '0.5rem 1rem' }}
                title={
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        {input.optional && (
                            <FormControl>
                                <FormControlLabel
                                    slotProps={{ typography: { variant: 'body2' } }}
                                    control={
                                        <Checkbox
                                            size="small"
                                            checked={value.includeInput}
                                            onChange={() => {
                                                if (!input.id) return;
                                                const newVal = !value.includeInput;
                                                setFieldValue(`ruleInputSettings.${index}.value`, {
                                                    ...value,
                                                    includeInput: newVal,
                                                    filterByExtraDatatypeTags:
                                                        newVal === false ? [] : value.filterByExtraDatatypeTags,
                                                    filterByTags: newVal === false ? [] : value.filterByTags,
                                                });
                                            }}
                                        />
                                    }
                                    label="Use this input"
                                />
                            </FormControl>
                        )}
                        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                            <Datatype
                                name={datatype.name || ''}
                                useShortName
                                size="lg"
                                displayMode="multi-line"
                                datatypeTags={input.datatype_tags ?? []}
                                annotations={[]}
                            />
                            {value.filterByExtraDatatypeTags.map((tag) => (
                                <DatatypeChip
                                    key={tag}
                                    textContent={tag}
                                    displayMode="single-line-ellipses"
                                    variant="filled"
                                    datatypeTagStyles={{
                                        fontSize: 14,
                                        height: 22,
                                        padding: 2,
                                        margin: 2,
                                    }}
                                    deleteIconSize={16}
                                    onDelete={(text) => {
                                        if (!input.id) return;
                                        setFieldValue(
                                            `ruleInputSettings.${index}.value.filterByExtraDatatypeTags`,
                                            value.filterByExtraDatatypeTags.filter((t) => t !== text)
                                        );
                                    }}
                                />
                            ))}
                            {value.filterByTags.map((tag) => (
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
                                    deleteIconSize={16}
                                    onDelete={(text) => {
                                        if (!input.id) return;
                                        setFieldValue(
                                            `ruleInputSettings.${index}.value.filterByTags`,
                                            value.filterByTags.filter((t) => t !== text)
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
                        {value.includeInput && (
                            <Box sx={{ my: 1, width: '100%' }}>
                                {input.multi && (
                                    <FormControl sx={{ my: 2 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Input
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{ mb: 1, display: 'block' }}
                                        >
                                            This input can take multiple datasets. Enter the number of the expected
                                            number of datasets for each subject/session
                                        </Typography>
                                        <TextField
                                            placeholder="Number of inputs"
                                            size="small"
                                            type="number"
                                            value={value.inputMultiCount || ''}
                                            onChange={(e) => {
                                                const newVal = e.target.value;
                                                const num = parseInt(newVal);
                                                if (!input.id) return;
                                                setFieldValue(`ruleInputSettings.${index}.value.inputMultiCount`, num);
                                            }}
                                        />
                                    </FormControl>
                                )}

                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <ResolveAmbiguousCasesInputDatatypeTagFilter
                                        value={value}
                                        onChange={(newVal) => {
                                            console.log({ newVal });
                                            if (!input.id) return;
                                            setFieldValue(
                                                `ruleInputSettings.${index}.value.filterByExtraDatatypeTags`,
                                                [...newVal.filterByExtraDatatypeTags]
                                            );
                                        }}
                                    />

                                    <ResolveAmbiguousCasesInputAnnotationFilter
                                        value={value}
                                        onChange={(newVal) => {
                                            console.log({ newVal });
                                            if (!input.id) return;
                                            setFieldValue(`ruleInputSettings.${index}.value.filterByTags`, [
                                                ...newVal.filterByTags,
                                            ]);
                                        }}
                                    />
                                </Box>
                            </Box>
                        )}
                    </Box>
                    <Box sx={{ width: '100%' }}>
                        {value.includeInput && projectId && (
                            <FilteredSubjectSessionByInputDisplayTable
                                projectId={projectId}
                                input={{
                                    datatypeId: (input?.datatype as IDataType)?._id || '',
                                    datatypeTags: input.datatype_tags || [],
                                    isMulti: input.multi || false,
                                }}
                                datatypeTagFilters={value.filterByExtraDatatypeTags}
                                globalSessionFilter={globalSessionFilter}
                                globalSubjectFilter={globalSubjectFilter}
                                tagFilters={value.filterByTags}
                                inputSession={value.inputSession || undefined}
                                inputSubject={value.inputSubject || undefined}
                            />
                        )}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

export default AddRuleModalConfigureInput;
