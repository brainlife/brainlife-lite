import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import ResourcePageHeader from './ResourcePageHeader';

it.each([
    { type: 'aws_batch', count: 3, maxtask: 10, label: '3 running' },
    { type: 'slurm', count: 3, maxtask: 10, label: '3 / 10 running' },
    { type: 'slurm', count: 0, maxtask: undefined, label: '0 running' },
    { type: 'slurm', count: undefined, maxtask: 10, label: undefined },
])('labels $count running jobs on $type with a limit of $maxtask', ({ type, count, maxtask, label }) => {
    const resource = { _id: 'r', name: 'Cluster', active: true, resource_type: type, config: { maxtask } };
    render(<ResourcePageHeader resource={resource as never} runningJobCount={count} />, { wrapper: MemoryRouter });
    expect(screen.queryByText(/running$/)?.textContent).toBe(label);
});
