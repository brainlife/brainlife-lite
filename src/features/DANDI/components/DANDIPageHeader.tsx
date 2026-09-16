import { IDandiVersion, IDandiVersionDetails, IDandiset } from '@/models/Dandi.model';
import { Box, Typography } from '@mui/material';
import dandiLogo from '../img/dandi_logo.svg';
import DANDIPageStatsBar from './DANDIPageStatsBar';

function DANDIPageHeader({
    dandiset,
    displayVersion,
    versionDetails,
}: {
    dandiset: IDandiset;
    displayVersion?: IDandiVersion;
    versionDetails?: IDandiVersionDetails;
}) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: { xs: 2, md: 3 },
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                    p: 1,
                    flexShrink: 0,
                }}
            >
                <Box
                    component="img"
                    src={dandiLogo}
                    alt="DANDI"
                    sx={{ width: { xs: 72, md: 96 }, height: { xs: 72, md: 96 }, objectFit: 'contain' }}
                />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography className="line-clamp-2" variant="h5" fontWeight="bold" sx={{ color: 'section.datatypes' }}>
                    {displayVersion?.name || versionDetails?.name || 'No name'}
                </Typography>
                <Typography variant="body2" color="text.secondary" className="line-clamp-2">
                    {versionDetails?.description || 'No description'}
                </Typography>
                <Box sx={{ mt: 1 }}>
                    <DANDIPageStatsBar dandiset={dandiset} versionDetails={versionDetails} />
                </Box>
            </Box>
        </Box>
    );
}

export default DANDIPageHeader;
