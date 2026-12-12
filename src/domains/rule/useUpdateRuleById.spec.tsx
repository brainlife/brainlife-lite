import axiosInstance from '@/app/axios.config';
import { IApp, IAppWithInputOutputDatatypes } from '@/domains/app/App.model';
import { IRule, IRuleWithPopulatedAppAndInputOutputDatatypes } from './Pipeline.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { ruleQueries } from './ruleQueries';
import useUpdateRuleById from './useUpdateRuleById';

vi.mock('@/app/axios.config', () => ({ default: { put: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

const app: IAppWithInputOutputDatatypes = {
    _id: 'app-1',
    name: 'Test app',
    desc: '',
    inputs: [{ id: 'input', datatype: { _id: 'datatype-1', name: 'neuro/anat/t1w' } }],
    outputs: [],
};
const cachedRule: IRuleWithPopulatedAppAndInputOutputDatatypes = {
    _id: 'rule-1',
    project: 'project-1',
    name: 'Old rule name',
    app,
};
const unpopulatedApp: IApp = { ...app, inputs: [{ id: 'input', datatype: 'datatype-1' }] };

it.each([app._id, unpopulatedApp])(
    'preserves populated cached apps after updating a rule with app %j',
    async (responseApp) => {
        const response: IRule = { _id: cachedRule._id, name: 'New rule name', app: responseApp };
        vi.mocked(axiosInstance.put).mockResolvedValue({ data: response });
        const client = new QueryClient();
        const listKey = ruleQueries.projects.id('project-1').queryKey;
        const detailKey = ruleQueries.detail(cachedRule._id).queryKey;
        client.setQueryData(listKey, [cachedRule]);
        client.setQueryData(detailKey, cachedRule);
        const wrapper = ({ children }: PropsWithChildren) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result } = renderHook(useUpdateRuleById, { wrapper });

        await act(async () => {
            await result.current.mutateAsync({
                rule: { _id: cachedRule._id, name: response.name },
                projectId: 'project-1',
            });
        });

        const expectedRule = { ...cachedRule, name: response.name };
        expect(client.getQueryData(listKey)).toEqual([expectedRule]);
        expect(client.getQueryData(detailKey)).toEqual(expectedRule);
    }
);
