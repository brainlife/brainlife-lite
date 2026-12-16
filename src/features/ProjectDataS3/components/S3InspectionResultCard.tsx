import { S3InspectionItem } from '@/domains/taskFile/useInspectS3Selection';
import { Box, Chip, Typography } from '@mui/material';
import { getInspectionChip, getInspectionKindLabel } from './MapS3DataToDatatypeDialog.helpers';

export default function S3InspectionResultCard({ result }: { result: S3InspectionItem }) {
    const chip = getInspectionChip(result);

    return (
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.75 }}>
                <Typography variant="subtitle2">{getInspectionKindLabel(result.kind)}</Typography>
                {chip && <Chip size="small" color={chip.color} label={chip.label} />}
            </Box>
            <Typography variant="body2" noWrap title={result.path}>
                {result.path}
            </Typography>
            <Box component="details" sx={{ mt: 1 }}>
                <Typography
                    component="summary"
                    variant="caption"
                    color="text.secondary"
                    sx={{ cursor: 'pointer', width: 'fit-content' }}
                >
                    Details
                </Typography>
                <Box sx={{ mt: 0.75 }}>
                    {result.confidence > 0 && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            Match: {Math.round(result.confidence * 100)}%
                        </Typography>
                    )}
                    {result.metadata?.zarr_version && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            Zarr version: {result.metadata.zarr_version}
                        </Typography>
                    )}
                    {result.metadata?.ome_version && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            OME version: {result.metadata.ome_version}
                        </Typography>
                    )}
                    {result.metadata?.image_format && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            Format: {result.metadata.image_format === 'bigtiff' ? 'BigTIFF' : 'TIFF'}
                            {result.metadata.byte_order ? ` · ${result.metadata.byte_order.replace('-', ' ')}` : ''}
                        </Typography>
                    )}
                    {result.metadata?.axes?.length ? (
                        <Typography variant="caption" color="text.secondary" display="block">
                            Axes: {result.metadata.axes.join(', ')}
                        </Typography>
                    ) : null}
                    {!!result.evidence.length && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            Found: {result.evidence.join(' · ')}
                        </Typography>
                    )}
                    {result.validation?.ome_zarr && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            Metadata checks: {result.validation.ome_zarr.valid ? 'passed' : 'failed'}
                        </Typography>
                    )}
                    {result.validation?.bids && (
                        <Typography variant="caption" color="text.secondary" display="block">
                            BIDS: {result.validation.bids.status.replace(/-/g, ' ')}
                        </Typography>
                    )}
                    {result.validation?.ome_zarr?.warnings.map((warning) => (
                        <Typography key={warning} variant="caption" color="warning.main" display="block">
                            {warning}
                        </Typography>
                    ))}
                    {result.validation?.ome_zarr?.errors.map((validationError) => (
                        <Typography key={validationError} variant="caption" color="error.main" display="block">
                            {validationError}
                        </Typography>
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
