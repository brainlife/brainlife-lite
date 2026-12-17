import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import type { IStandardPipeline } from '@/domains/pipeline/standardPipelineQueries';
import StandardPipelineDialog from './StandardPipelineDialog';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1 } } }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@/composites/AppsPicker/AddRuleModalSelectApp', () => ({ default: () => <div>apps picker</div> }));

const app = {
    _id: 'a1',
    name: 'MRIQC',
    github: 'brainlife/app-mriqc',
    github_branch: 'main',
    config: { fd: { type: 'number', default: 0.5, desc: 'motion threshold' }, t1: { type: 'input' } },
    inputs: [{ id: 't1', datatype: { name: 'neuro/anat/t1w' }, multi: false }],
    outputs: [{ id: 'qc', datatype: { name: 'report/mriqc' }, archive: true }],
};

const pipeline = (over: Partial<IStandardPipeline> = {}): IStandardPipeline => ({
    _id: 'p1',
    name: 'QC',
    owner: { kind: 'organization', id: 'o1' },
    version: 1,
    active: true,
    resource_id: 'r1',
    rules: [{ step: 's0000abcd', name: 'MRIQC', app: 'a1', config: { fd: 0.5 }, input_tags: { t1: ['raw'] } }],
    ...over,
});

function setup(props: Partial<React.ComponentProps<typeof StandardPipelineDialog>> = {}) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <StandardPipelineDialog organizationId="o1" onClose={vi.fn()} {...props} />
        </QueryClientProvider>
    );
}

const lastPut = () => vi.mocked(axiosInstance.put).mock.calls.at(-1)?.[1] as Record<string, unknown>;

describe('StandardPipelineDialog', () => {
    beforeEach(() => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
        vi.stubEnv('VITE_AMARETTI_API_URL', 'https://am.test/');
        vi.mocked(axiosInstance.put).mockReset().mockResolvedValue({ data: {} });
        vi.mocked(axiosInstance.get)
            .mockReset()
            .mockImplementation(async (url: string) => {
                if (url.startsWith('https://am.test/resource'))
                    return {
                        data: {
                            resources: [
                                { _id: 'r1', name: 'Lab cluster', active: true },
                                { _id: 'r2', name: 'Off cluster', active: false },
                            ],
                        },
                    };
                if (url.startsWith('https://wh.test/app/info/')) return { data: { branches: [], tags: [] } };
                if (url.startsWith('https://wh.test/app')) return { data: { apps: [app] } };
                return { data: { branches: [], tags: [] } };
            });
    });

    it('lists usable resources, keeps the saved one, and clears it with ""', async () => {
        setup({ pipeline: pipeline() });
        const picker = screen.getByRole('combobox', { name: 'Compute resource' });
        await waitFor(() => expect(picker).toHaveTextContent('Lab cluster'));
        fireEvent.mouseDown(picker);
        const options = within(await screen.findByRole('listbox')).getAllByRole('option');
        expect(options.map((o) => o.textContent)).toEqual(['Public resources (default)', 'Lab cluster']);
        fireEvent.click(options[0]);
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(axiosInstance.put).toHaveBeenCalled());
        expect(lastPut()).toMatchObject({ resource_id: '' });
    });

    it('sends the chosen resource with the steps', async () => {
        setup({ pipeline: pipeline({ resource_id: undefined }) });
        const picker = screen.getByRole('combobox', { name: 'Compute resource' });
        fireEvent.mouseDown(picker);
        fireEvent.click(await screen.findByRole('option', { name: 'Lab cluster' }));
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(axiosInstance.put).toHaveBeenCalled());
        expect(lastPut()).toMatchObject({ resource_id: 'r1', rules: [{ step: 's0000abcd' }] });
    });

    it("saves a changed App setting and disables a saved step's inputs and outputs", async () => {
        setup({ pipeline: pipeline() });
        fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
        const tags = await screen.findByRole('textbox', { name: 'Object tags' });
        expect(tags).toBeDisabled();
        expect(tags).toHaveValue('raw');
        expect(screen.getByRole('checkbox', { name: 'Archive this output' })).toBeDisabled();
        fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0.2' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(axiosInstance.put).toHaveBeenCalled());
        expect(lastPut()).toMatchObject({ rules: [{ step: 's0000abcd', config: { fd: 0.2 } }] });
    });

    it('hides subject and session overrides but keeps the ones a saved step already has', async () => {
        // steps saved through the API may carry overrides this editor no longer shows; saving must not drop them
        const withOverrides = {
            step: 's0000abcd',
            name: 'MRIQC',
            app: 'a1',
            config: { fd: 0.5 },
            input_tags: { t1: ['raw'] },
            input_subject: { t1: 'template' },
            input_session: { t1: 'ses-1' },
        };
        setup({ pipeline: pipeline({ rules: [withOverrides] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
        await screen.findByRole('textbox', { name: 'Object tags' });
        expect(screen.queryByLabelText(/subject/i)).not.toBeInTheDocument();
        expect(screen.queryByLabelText(/session/i)).not.toBeInTheDocument();
        fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0.2' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(axiosInstance.put).toHaveBeenCalled());
        expect(lastPut()).toMatchObject({
            rules: [{ config: { fd: 0.2 }, input_subject: { t1: 'template' }, input_session: { t1: 'ses-1' } }],
        });
    });

    it("lets a new step's inputs and outputs change and saves them", async () => {
        const unsaved = pipeline({ rules: [{ name: 'MRIQC', app: 'a1', config: { fd: 0.5 } }] });
        setup({ pipeline: unsaved });
        fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
        const tags = await screen.findByRole('textbox', { name: 'Object tags' });
        expect(tags).toBeEnabled();
        fireEvent.change(tags, { target: { value: 'raw, !bad' } });
        fireEvent.blur(tags);
        fireEvent.click(screen.getByRole('checkbox', { name: 'Archive this output' }));
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(axiosInstance.put).toHaveBeenCalled());
        expect(lastPut()).toMatchObject({
            rules: [{ input_tags: { t1: ['raw', '!bad'] }, archive: { qc: { do: true } } }],
        });
    });
});
