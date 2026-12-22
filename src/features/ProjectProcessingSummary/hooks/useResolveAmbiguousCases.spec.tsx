import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { IApp } from '@/domains/app/App.model';
import type { IRule, IRuleInputControl } from '@/domains/rule/Rule.model';
import useResolveAmbiguousCases from './useResolveAmbiguousCases';

const queryData: { rule?: IRule; app?: IApp } = {};

vi.mock('@tanstack/react-query', () => ({
    useQuery: ({ kind }: { kind: 'rule' | 'app' | 'datasets' }) => ({
        data: kind === 'datasets' ? [] : queryData[kind],
        isLoading: false,
    }),
}));
vi.mock('@/domains/rule/ruleQueries', () => ({ ruleQueries: { detail: () => ({ kind: 'rule' }) } }));
vi.mock('@/domains/app/appQueries', () => ({ appQueries: { detail: () => ({ kind: 'app' }) } }));
vi.mock('@/domains/dataset/datasetQueries', () => ({
    datasetQueries: { byIds: { ids: () => ({ kind: 'datasets' }) } },
}));
vi.mock('@/domains/rule/useGetRuleLog', () => ({ default: () => ({ data: undefined, isLoading: false }) }));
vi.mock('@/domains/rule/useUpdateRuleById', () => ({ default: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));
vi.mock('notistack', () => ({ enqueueSnackbar: vi.fn() }));

const app = { _id: 'app-1', inputs: [{ id: 'input-1', datatype: 'dt-1' }] } as unknown as IApp;
const buildRule = (subject: string) =>
    ({ _id: 'rule-1', app: 'app-1', input_subject: { 'input-1': subject } }) as unknown as IRule;

const renderResolve = (open: boolean) =>
    renderHook(
        (props: { open: boolean }) =>
            useResolveAmbiguousCases({ ...props, ruleId: 'rule-1', inputId: 'input-1', onClose: vi.fn() }),
        {
            initialProps: { open },
        }
    );

describe('useResolveAmbiguousCases', () => {
    it('shows the saved input setting of the rule', () => {
        queryData.rule = buildRule('sub-01');
        queryData.app = app;
        const { result } = renderResolve(true);

        expect(result.current.ruleInputSetting?.value.inputSubject).toBe('sub-01');
        expect(result.current.canSave).toBe(false);
    });

    it('drops the edit when the dialog closes and opens again', () => {
        queryData.rule = buildRule('sub-01');
        queryData.app = app;
        const { result, rerender } = renderResolve(true);
        act(() =>
            result.current.handleInputChange({
                ...(result.current.ruleInputSetting?.value as IRuleInputControl),
                inputSubject: 'sub-02',
            })
        );
        expect(result.current.ruleInputSetting?.value.inputSubject).toBe('sub-02');
        expect(result.current.canSave).toBe(true);

        rerender({ open: false });
        rerender({ open: true });

        expect(result.current.ruleInputSetting?.value.inputSubject).toBe('sub-01');
        expect(result.current.canSave).toBe(false);
    });

    it('keeps the edit when the rule is refetched', () => {
        queryData.rule = buildRule('sub-01');
        queryData.app = app;
        const { result, rerender } = renderResolve(true);
        act(() =>
            result.current.handleInputChange({
                ...(result.current.ruleInputSetting?.value as IRuleInputControl),
                inputSubject: 'sub-02',
            })
        );

        queryData.rule = buildRule('sub-01');
        rerender({ open: true });

        expect(result.current.ruleInputSetting?.value.inputSubject).toBe('sub-02');
    });

    it('has no input setting for an input the app does not have', () => {
        queryData.rule = buildRule('sub-01');
        queryData.app = app;
        const { result } = renderHook(() =>
            useResolveAmbiguousCases({ open: true, ruleId: 'rule-1', inputId: 'missing', onClose: vi.fn() })
        );

        expect(result.current.ruleInputSetting).toBeNull();
    });
});
