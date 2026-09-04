import SelectProjectAnnotationsAutocomplete from '@/components/SelectProjectAnnotationsAutocomplete';
import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { FormControl, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';

function ResolveAmbiguousCasesInputAnnotationFilter({
    value,
    onChange,
}: {
    value: IRuleInputControl;
    onChange: (newValue: IRuleInputControl) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <FormControl>
            <Typography variant="body2">Filter by Annotation</Typography>
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ marginBottom: '4px', display: 'block', fontSize: '12px' }}
            >
                Annotations are used to describe the data and is added by the user. Annotation exclusion is also
                supported (<strong style={{ margin: '0 3px' }}>!</strong>annotation_to_exclude)
            </Typography>

            <SelectProjectAnnotationsAutocomplete
                projectId={projectId}
                placeholder="Add new annotation filter"
                onChange={(newAnnotations) => {
                    // we only expect an array of size 1 here as we are passing
                    // an empty array as the value
                    const newVal = newAnnotations[0];

                    const existing = value.filterByTags;
                    let update: string[];
                    if (existing.includes(newVal)) {
                        update = existing.filter((tag) => tag !== newVal);
                    } else {
                        update = [...existing, newVal];
                    }
                    onChange({
                        ...value,
                        filterByTags: update,
                    });
                }}
                annotations={[]}
            />
        </FormControl>
    );
}

export default ResolveAmbiguousCasesInputAnnotationFilter;
