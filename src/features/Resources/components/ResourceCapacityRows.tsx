import { IResource } from '@/domains/resource/Resource.model';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { TableCell, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

export default function ResourceCapacityRows({ resource }: { resource: IResource }) {
    const configuredEnvironment = resource.aws_config?.batch_compute_environment;
    const capacity = useQuery(resourceQueries.batchCapacity(resource));
    const environments = capacity.data?.environments ?? [];
    // Do not guess or sum capacity when a queue has multiple environments.
    const onlyEnvironment = environments.length === 1 ? environments[0] : undefined;
    const environment = configuredEnvironment
        ? environments.find((item) => item.name === configuredEnvironment || item.arn === configuredEnvironment)
        : onlyEnvironment;
    const maximum = environment?.computeResources?.maxvCpus;
    const hasMaximum = !capacity.isError && typeof maximum === 'number' && Number.isFinite(maximum) && maximum >= 0;
    const perJob = resource.aws_config?.default_vcpus;
    const hasPerJob = typeof perJob === 'number' && Number.isFinite(perJob) && perJob > 0;
    const unavailable = capacity.isPending ? 'Loading…' : 'Unavailable';

    return (
        <>
            <TableRow>
                <TableCell sx={{ color: 'text.secondary' }}>Maximum capacity</TableCell>
                <TableCell>{hasMaximum ? `${maximum.toLocaleString()} vCPUs` : unavailable}</TableCell>
            </TableRow>
            <TableRow>
                <TableCell sx={{ color: 'text.secondary' }}>Default per job</TableCell>
                <TableCell>{hasPerJob ? `${perJob.toLocaleString()} vCPUs` : 'Not configured'}</TableCell>
            </TableRow>
            <TableRow>
                <TableCell sx={{ color: 'text.secondary' }}>Estimated concurrent jobs</TableCell>
                <TableCell>
                    {hasMaximum && hasPerJob ? Math.floor(maximum / perJob).toLocaleString() : unavailable}
                    <Typography variant="caption" color="text.secondary" display="block">
                        CPU-based estimate shared across users. Memory, GPUs, job overrides, and AWS availability may
                        change actual concurrency.
                    </Typography>
                </TableCell>
            </TableRow>
        </>
    );
}
