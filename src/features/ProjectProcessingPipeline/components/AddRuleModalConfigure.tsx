import DisplayAppSummary from '@/composites/DisplayAppSummary';
import PageSection from '@/ui/Layout/PageSection';
import { IApp } from '@/domains/app/App.model';
import { Button, DialogActions, DialogContent, Stack } from '@mui/material';
import { FormikProps } from 'formik';
import { useSnackbar } from 'notistack';
import { IRuleModalConfigureState, TWizardStep } from '../hooks/useAddRuleForm';
import AddRuleModalConfigureInputs from './AddRuleModalConfigureInputs';
import AddRuleModalConfigureOutputs from './AddRuleModalConfigureOutputs';
import AddRuleModalConfigureSettings from './AddRuleModalConfigureSettings';
import Page from '@/ui/Layout/Page';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

export function AddRuleModalConfigureStep({
    formik,
    selectedApp,
    currentStep,
}: {
    formik: FormikProps<IRuleModalConfigureState>;
    selectedApp: IApp;
    currentStep: TWizardStep;
}) {
    if (currentStep === TWizardStep.CONFIGURE_SETTINGS) {
        return <AddRuleModalConfigureSettings {...formik} selectedApp={selectedApp} />;
    }
    if (currentStep === TWizardStep.CONFIGURE_INPUTS) return <AddRuleModalConfigureInputs {...formik} />;
    if (currentStep === TWizardStep.CONFIGURE_OUTPUTS) return <AddRuleModalConfigureOutputs {...formik} />;
    return null;
}

function AddRuleModalConfigure({
    formik,
    isPending,
    onBack,
    selectedApp,
    onNext,
    currentStep,
}: {
    formik: FormikProps<IRuleModalConfigureState>;
    isPending: boolean;
    onBack: () => void;
    selectedApp: IApp;
    onNext: () => void;
    currentStep: TWizardStep;
}) {
    const { enqueueSnackbar } = useSnackbar();

    return (
        <>
            <DialogContent sx={{ ...sleekScrollbarSx, flex: 1, minHeight: 0, padding: 0 }}>
                <Page>
                    <Stack spacing={2}>
                        <PageSection>
                            <DisplayAppSummary app={selectedApp} />
                        </PageSection>
                        <AddRuleModalConfigureStep
                            formik={formik}
                            selectedApp={selectedApp}
                            currentStep={currentStep}
                        />
                    </Stack>
                </Page>
            </DialogContent>
            <DialogActions
                sx={{
                    padding: '1rem 4rem',
                    marginRight: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: 'surfaceMuted',
                }}
            >
                <Button color="error" onClick={onBack}>
                    {currentStep === TWizardStep.CONFIGURE_SETTINGS ? 'Back to Select App' : 'Back'}
                </Button>
                <Button
                    variant="contained"
                    disabled={!formik.isValid}
                    loading={isPending}
                    color="primary"
                    sx={{ width: '250px' }}
                    onClick={() => {
                        if (!formik.isValid) {
                            enqueueSnackbar(
                                'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                                { variant: 'warning' }
                            );
                        } else if (currentStep === TWizardStep.CONFIGURE_OUTPUTS) {
                            formik.handleSubmit();
                        } else {
                            onNext();
                        }
                    }}
                >
                    {currentStep === TWizardStep.CONFIGURE_OUTPUTS ? 'Complete' : 'Next'}
                </Button>
            </DialogActions>
        </>
    );
}

export default AddRuleModalConfigure;
