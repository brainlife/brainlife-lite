import DisplayAppSummary from '@/components/DisplayAppSummary';
import { IApp } from '@/models/App.model';
import { Box, Button, DialogActions, DialogContent } from '@mui/material';
import { FormikProps } from 'formik';
import { useSnackbar } from 'notistack';
import { IRuleModalConfigureState, TWizardStep } from './AddRuleModal.types';
import AddRuleModalConfigureInputs from './AddRuleModalConfigureInputs';
import AddRuleModalConfigureOutputs from './AddRuleModalConfigureOutputs';
import AddRuleModalConfigureSettings from './AddRuleModalConfigureSettings';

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
            <DialogContent
                sx={{
                    padding: '0 6rem',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    bgcolor: 'surfaceMuted',
                }}
            >
                <Box>
                    <DisplayAppSummary app={selectedApp} />
                </Box>
                <Box sx={{ overflow: 'auto', mt: 2 }} className="sleek-scrollbar">
                    {currentStep === TWizardStep.CONFIGURE_SETTINGS ? (
                        <AddRuleModalConfigureSettings {...formik} selectedApp={selectedApp} />
                    ) : currentStep === TWizardStep.CONFIGURE_INPUTS ? (
                        <AddRuleModalConfigureInputs {...formik} />
                    ) : currentStep === TWizardStep.CONFIGURE_OUTPUTS ? (
                        <AddRuleModalConfigureOutputs {...formik} />
                    ) : null}
                </Box>
            </DialogContent>
            <DialogActions
                sx={{
                    padding: '1rem 6rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                }}
            >
                <Button variant="outlined" color="error" sx={{ width: '250px' }} onClick={onBack}>
                    {currentStep === TWizardStep.CONFIGURE_SETTINGS ? 'Back to Select App' : 'Back'}
                </Button>
                <Button
                    variant="contained"
                    disableElevation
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
                    {currentStep === TWizardStep.CONFIGURE_OUTPUTS ? 'Add Automation' : 'Next'}
                </Button>
            </DialogActions>
        </>
    );
}

export default AddRuleModalConfigure;
