import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceCapacityRows from './ResourceCapacityRows';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
const resource: IResource = {
    _id: 'heavy-cpu',
    name: 'Heavy CPU',
    avatar: '',
    resource_type: 'aws_batch',
    aws_config: { batch_compute_environment: 'heavy', default_vcpus: 16 },
};
function show(input = resource) {
    return render(
        <QueryClientProvider client={new QueryClient()}>
            <table>
                <tbody>
                    <ResourceCapacityRows resource={input} />
                </tbody>
            </table>
        </QueryClientProvider>
    );
}
beforeEach(() => {
    mocks.get.mockReset();
});
afterEach(cleanup);

it('uses the configured environment rather than another environment in the queue', async () => {
    mocks.get.mockResolvedValue({
        data: {
            environments: [
                { name: 'other', arn: 'other-arn', computeResources: { maxvCpus: 256 } },
                { name: 'heavy', arn: 'heavy-arn', computeResources: { maxvCpus: 80 } },
            ],
        },
    });
    show();
    expect(await screen.findByText('80 vCPUs')).toBeInTheDocument();
    expect(screen.getByText('16 vCPUs')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(mocks.get.mock.calls[0][0]).toContain('resource/heavy-cpu/batch/compute-environment');
});

it('does not invent capacity when the request fails', async () => {
    mocks.get.mockRejectedValue(new Error('Forbidden'));
    show();
    expect(await screen.findAllByText('Unavailable')).toHaveLength(2);
    expect(screen.getByText('16 vCPUs')).toBeInTheDocument();
});

it('preserves zero capacity and avoids dividing by an unset job default', async () => {
    mocks.get.mockResolvedValue({
        data: { environments: [{ name: 'heavy', arn: 'heavy-arn', computeResources: { maxvCpus: 0 } }] },
    });
    show({ ...resource, aws_config: { default_vcpus: 0 } });
    expect(await screen.findByText('0 vCPUs')).toBeInTheDocument();
    expect(screen.getByText('Not configured')).toBeInTheDocument();
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
});

it('does not guess capacity for multiple environments without a configured match', async () => {
    mocks.get.mockResolvedValue({
        data: {
            environments: ['one', 'two'].map((name) => ({ name, arn: name, computeResources: { maxvCpus: 80 } })),
        },
    });
    show({ ...resource, aws_config: { default_vcpus: 16 } });
    expect(await screen.findAllByText('Unavailable')).toHaveLength(2);
});
