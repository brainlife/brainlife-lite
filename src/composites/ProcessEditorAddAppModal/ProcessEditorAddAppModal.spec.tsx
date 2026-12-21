import type { IInstance } from '@/domains/instance/Instance.model';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ProcessEditorAddAppModal from './ProcessEditorAddAppModal';
import { ProcessEditorAddAppStep } from './ProcessEditorAddAppModal.types';

let wizard: { currentStep: ProcessEditorAddAppStep; selectedApp?: { _id: string } };

vi.mock('./useProcessEditorAddAppWizard', () => ({
    default: () => ({ ...wizard, outputsConfig: { archive: false, annotations: [] }, errors: {} }),
}));
vi.mock('@/composites/DisplayAppSummary', () => ({ default: () => <div>app summary</div> }));
vi.mock('./ProcessEditorAddAppModalHeader', () => ({ default: () => null }));
vi.mock('./ProcessEditorAddAppModalSelectApp', () => ({ default: () => <div data-testid="step">select app</div> }));
vi.mock('./ProcessEditorAddAppModalSettings', () => ({ default: () => <div data-testid="step">settings</div> }));
vi.mock('./ProcessEditorAddAppModalInputs', () => ({ default: () => <div data-testid="step">inputs</div> }));
vi.mock('./ProcessEditorAddAppModalOutputs', () => ({ default: () => <div data-testid="step">outputs</div> }));

afterEach(cleanup);

const selectedApp = { _id: 'a1' };

it.each([
    [ProcessEditorAddAppStep.SELECT_APP, selectedApp, 'select app'],
    [ProcessEditorAddAppStep.SELECT_INPUTS, undefined, 'select app'],
    [ProcessEditorAddAppStep.CONFIGURE_SETTINGS, selectedApp, 'settings'],
    [ProcessEditorAddAppStep.SELECT_INPUTS, selectedApp, 'inputs'],
    [ProcessEditorAddAppStep.CONFIGURE_OUTPUTS, selectedApp, 'outputs'],
])('at step %s with app %o shows only "%s"', (currentStep, app, stepContent) => {
    wizard = { currentStep, selectedApp: app };
    render(
        <ProcessEditorAddAppModal
            isOpen
            onClose={vi.fn()}
            instance={{} as IInstance}
            dataNodes={[]}
            tasksById={new Map()}
            userId="u1"
            onAdded={vi.fn()}
        />
    );
    expect(screen.getAllByTestId('step').map((step) => step.textContent)).toEqual([stepContent]);
});
