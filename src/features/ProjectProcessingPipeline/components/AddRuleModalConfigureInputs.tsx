import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import AddRuleModalGlobalSubjectSessionFilter from '@/features/ProjectProcessingPipeline/components/AddRuleModalGlobalSubjectSessionFilter';
import { Link, Typography } from '@mui/material';
import { FormikProps } from 'formik';
import { useCallback } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureInput from './AddRuleModalConfigureInput';

function AddRuleModalConfigureInputs({ values, setFieldValue }: FormikProps<IRuleModalConfigureState>) {
    const updateSubjectFilter = useCallback(
        (newValue: string) => {
            void setFieldValue('globalInputSubjectFilter', newValue);
        },
        [setFieldValue]
    );
    const updateSessionFilter = useCallback(
        (newValue: string) => {
            void setFieldValue('globalInputSessionFilter', newValue);
        },
        [setFieldValue]
    );

    return (
        <>
            <EditFormSection
                title="Global Subject & session filters"
                showDivider={false}
                description={
                    <Typography variant="body2" color="text.secondary">
                        Identify which subjects and sessions in your project this automation should run on. brainlife.io
                        uses{' '}
                        <Link
                            href="https://en.wikipedia.org/wiki/Regular_expression"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ textDecoration: 'underline' }}
                        >
                            regex
                        </Link>{' '}
                        to match subjects and sessions.
                    </Typography>
                }
            >
                <PageSection>
                    <AddRuleModalGlobalSubjectSessionFilter
                        subjectFilter={values.globalInputSubjectFilter || ''}
                        sessionFilter={values.globalInputSessionFilter || ''}
                        onSubjectFilterChange={updateSubjectFilter}
                        onSessionFilterChange={updateSessionFilter}
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Configure inputs"
                showDivider={false}
                description={
                    <Typography variant="body2" color="text.secondary">
                        brainlife.io searches all included subject/sessions for the inputs below. When multiple datasets
                        of the same datatype exist, use filters to select the intended data.
                    </Typography>
                }
            >
                {values.ruleInputSettings.length === 0 ? (
                    <Typography color="warning.main" variant="body2">
                        This app has no inputs
                    </Typography>
                ) : (
                    values.ruleInputSettings.map(({ input, value }, index) => (
                        <AddRuleModalConfigureInput
                            key={input.id}
                            index={index}
                            input={input}
                            value={value}
                            globalSubjectFilter={values.globalInputSubjectFilter}
                            globalSessionFilter={values.globalInputSessionFilter}
                            setFieldValue={setFieldValue}
                        />
                    ))
                )}
            </EditFormSection>
        </>
    );
}

export default AddRuleModalConfigureInputs;
