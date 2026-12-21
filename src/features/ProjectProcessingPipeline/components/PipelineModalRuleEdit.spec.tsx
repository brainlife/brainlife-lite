import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { FormikProps } from 'formik';
import type { IApp } from '@/domains/app/App.model';
import type { IRule } from '@/domains/rule/Rule.model';
import type { IRuleModalConfigureState } from '../hooks/useAddRuleForm';
import PipelineModalRuleEdit from './PipelineModalRuleEdit';

const settingsRenders: IRuleModalConfigureState[] = [];

vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({}) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@/domains/rule/useUpdateRuleById', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('./AddRuleModalConfigureSettings', () => ({
    default: ({ values }: FormikProps<IRuleModalConfigureState>) => {
        settingsRenders.push(values);
        const threshold = values.appConfigs.find((config) => config.configKey === 'threshold');
        return <div data-testid="threshold">{String(threshold?.value)}</div>;
    },
}));
vi.mock('./AddRuleModalConfigureInputs', () => ({ default: () => null }));
vi.mock('./AddRuleModalConfigureOutputs', () => ({ default: () => null }));

const app = {
    _id: 'app-1',
    config: { threshold: { type: 'number', default: 1 } },
    inputs: [],
    outputs: [],
} as unknown as IApp;

const buildRule = (name: string, threshold: number) =>
    ({ _id: 'rule-1', name, config: { threshold } }) as unknown as IRule;

describe('PipelineModalRuleEdit', () => {
    it('fills the form from the rule on the first render', () => {
        settingsRenders.length = 0;
        render(<PipelineModalRuleEdit rule={buildRule('First', 5)} app={app} onBack={vi.fn()} />);

        expect(settingsRenders[0].appConfigs.find((config) => config.configKey === 'threshold')?.value).toBe(5);
        expect(screen.getByTestId('threshold')).toHaveTextContent('5');
    });

    it('shows the new rule name and config when the rule prop changes', () => {
        const { rerender } = render(<PipelineModalRuleEdit rule={buildRule('First', 5)} app={app} onBack={vi.fn()} />);
        expect(screen.getByLabelText('Automation name')).toHaveValue('First');

        rerender(<PipelineModalRuleEdit rule={buildRule('Second', 9)} app={app} onBack={vi.fn()} />);

        expect(screen.getByLabelText('Automation name')).toHaveValue('Second');
        expect(screen.getByTestId('threshold')).toHaveTextContent('9');
    });

    it('starts the form with the saved subject filter and output archive choice', () => {
        settingsRenders.length = 0;
        const appWithOutput = { ...app, outputs: [{ id: 'out1', archive: true }] } as unknown as IApp;
        const rule = {
            ...buildRule('First', 5),
            subject_match: 'sub-0[12]',
            archive: { out1: { do: false, desc: 'kept' } },
        } as unknown as IRule;

        render(<PipelineModalRuleEdit rule={rule} app={appWithOutput} onBack={vi.fn()} />);

        expect(settingsRenders[0].globalInputSubjectFilter).toBe('sub-0[12]');
        expect(settingsRenders[0].ruleOutputSettings[0].value).toMatchObject({
            description: 'kept',
            includeOutput: false,
        });
    });
});
