import PageSection from '@/components/PageSection';
import ResourceCapacityRows from './ResourceCapacityRows';
import { IResource } from '@/models/Resource.model';
import { Box, Stack, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import { Settings2 } from 'lucide-react';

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
        <PageSection title="Configuration" icon={<Settings2 size={20} />} accent="resources">
            <Stack spacing={3}>
                {isAwsBatch && resource.aws_config && (
                    <Table size="small">
                        <TableBody>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, width: 200 }}>Region</TableCell>
                                <TableCell>{resource.aws_config.region ?? '—'}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>Job queue</TableCell>
                                <TableCell>{resource.aws_config.batch_queue ?? '—'}</TableCell>
                            </TableRow>
                            {resource.config?.validation_batch_queue && (
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Validation queue</TableCell>
                                    <TableCell>{resource.config.validation_batch_queue}</TableCell>
                                </TableRow>
                            )}
                            {resource.aws_config.batch_compute_environment && (
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Compute environment</TableCell>
                                    <TableCell>{resource.aws_config.batch_compute_environment}</TableCell>
                                </TableRow>
                            )}
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>Job definition</TableCell>
                                <TableCell>{resource.aws_config.job_definition_name ?? '—'}</TableCell>
                            </TableRow>
                            <ResourceCapacityRows resource={resource} />
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>Default memory</TableCell>
                                <TableCell>
                                    {resource.aws_config.default_memory !== undefined
                                        ? `${resource.aws_config.default_memory} MiB`
                                        : '—'}
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>Default timeout</TableCell>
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
                        <Typography variant="subtitle2" color="primary" fontWeight="bold">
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
                        <Typography variant="subtitle2" color="primary" fontWeight="bold">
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
                        <Typography variant="subtitle2" color="primary" fontWeight="bold" gutterBottom>
                            Environment variables
                        </Typography>
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{
                                m: 0,
                                p: 1.5,
                                bgcolor: 'grey.50',
                                borderRadius: 1,
                                maxHeight: 250,
                                overflow: 'auto',
                                fontFamily: 'monospace',
                                fontSize: '0.8rem',
                            }}
                        >
                            {JSON.stringify(visibleEnvs, null, 4)}
                        </Typography>
                    </Box>
                )}

                {resource.citation && (
                    <Box>
                        <Typography variant="subtitle2" color="primary" fontWeight="bold">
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
