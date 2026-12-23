import { render, screen } from '@testing-library/react';
import type { FormikProps } from 'formik';
import { describe, expect, it, vi } from 'vitest';
import type { IApp } from '@/domains/app/App.model';
import { TWizardStep, type IRuleModalConfigureState } from '../hooks/useAddRuleForm';
import AddRuleModalConfigure from './AddRuleModalConfigure';

vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@/composites/DisplayAppSummary', () => ({ default: () => null }));
vi.mock('./AddRuleModalConfigureSettings', () => ({ default: () => <div>settings form</div> }));
vi.mock('./AddRuleModalConfigureInputs', () => ({ default: () => <div>inputs form</div> }));
vi.mock('./AddRuleModalConfigureOutputs', () => ({ default: () => <div>outputs form</div> }));

const shownForms = (currentStep: TWizardStep) => {
    render(
        <AddRuleModalConfigure
            formik={{ isValid: true } as FormikProps<IRuleModalConfigureState>}
            isPending={false}
            onBack={vi.fn()}
            selectedApp={{} as IApp}
            onNext={vi.fn()}
            currentStep={currentStep}
        />
    );
    return screen.queryAllByText(/ form$/).map((form) => form.textContent);
};

describe('AddRuleModalConfigure', () => {
    it.each([
        [TWizardStep.CONFIGURE_SETTINGS, ['settings form']],
        [TWizardStep.CONFIGURE_INPUTS, ['inputs form']],
        [TWizardStep.CONFIGURE_OUTPUTS, ['outputs form']],
        [TWizardStep.SELECT_APP, []],
    ])('shows the form for the %s step', (currentStep, forms) => {
        expect(shownForms(currentStep)).toEqual(forms);
    });
});
