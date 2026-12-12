import PageSection from '@/components/Layout/PageSection';
import ResourceCapacityRows from './ResourceCapacityRows';
import { IResource } from '@/domains/resource/Resource.model';
import { Box, Stack, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';

function ResourceSectionConfiguration({ resource }: { resource: IResource }) {
    const isAwsBatch = resource.resource_type === 'aws_batch';
    const visibleEnvs = resource._canedit === true ? resource.envs : undefined;
    const envEntries = visibleEnvs ? Object.entries(visibleEnvs) : [];
    const hasConfig =
        (isAwsBatch && resource.aws_config) ||
        resource.config?.io_hostname ||
        resource.config?.workdir ||
        envEntries.length > 0 ||
        resource.citation;

    if (!hasConfig) return null;

    return (
        <PageSection title="Configuration">
            <Stack spacing={2}>
                {isAwsBatch && resource.aws_config && (
                    <Table size="small">
                        <TableBody>
                            <TableRow>
                                <TableCell sx={{ color: 'text.secondary', width: 200 }}>Region</TableCell>
                                <TableCell>{resource.aws_config.region ?? '—'}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ color: 'text.secondary' }}>Job queue</TableCell>
                                <TableCell>{resource.aws_config.batch_queue ?? '—'}</TableCell>
                            </TableRow>
                            {resource.config?.validation_batch_queue && (
                                <TableRow>
                                    <TableCell sx={{ color: 'text.secondary' }}>Validation queue</TableCell>
                                    <TableCell>{resource.config.validation_batch_queue}</TableCell>
                                </TableRow>
                            )}
                            {resource.aws_config.batch_compute_environment && (
                                <TableRow>
                                    <TableCell sx={{ color: 'text.secondary' }}>Compute environment</TableCell>
                                    <TableCell>{resource.aws_config.batch_compute_environment}</TableCell>
                                </TableRow>
                            )}
                            <TableRow>
                                <TableCell sx={{ color: 'text.secondary' }}>Job definition</TableCell>
                                <TableCell>{resource.aws_config.job_definition_name ?? '—'}</TableCell>
                            </TableRow>
                            <ResourceCapacityRows resource={resource} />
                            <TableRow>
                                <TableCell sx={{ color: 'text.secondary' }}>Default memory</TableCell>
                                <TableCell>
                                    {resource.aws_config.default_memory !== undefined
                                        ? `${resource.aws_config.default_memory} MiB`
                                        : '—'}
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ color: 'text.secondary' }}>Default timeout</TableCell>
                                <TableCell>
                                    {resource.aws_config.default_timeout !== undefined
                                        ? `${resource.aws_config.default_timeout}s`
                                        : '—'}
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                )}

                {!isAwsBatch && resource.config?.io_hostname && (
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            IO hostname
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Optional hostname used to transfer data in and out of this resource.
                        </Typography>
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}
                        >
                            {resource.config.io_hostname}
                        </Typography>
                    </Box>
                )}

                {!isAwsBatch && resource.config?.workdir && (
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Workdir
                        </Typography>
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}
                        >
                            {resource.config.workdir}
                        </Typography>
                    </Box>
                )}

                {envEntries.length > 0 && (
                    <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            Environment variables
                        </Typography>
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{
                                m: 0,
                                p: 1.5,
                                bgcolor: 'surfaceMuted',
                                borderRadius: 1,
                                maxHeight: 250,
                                overflow: 'auto',
                                fontFamily: 'monospace',
                                fontSize: '0.65rem',
                            }}
                        >
                            {JSON.stringify(visibleEnvs, null, 4)}
                        </Typography>
                    </Box>
                )}

                {resource.citation && (
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Citation
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontStyle="italic">
                            {resource.citation}
                        </Typography>
                    </Box>
                )}
            </Stack>
        </PageSection>
    );
}

export default ResourceSectionConfiguration;
