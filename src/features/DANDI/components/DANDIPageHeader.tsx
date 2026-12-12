import EntityHeader from '@/components/Layout/EntityHeader';
import { IDandiVersion, IDandiVersionDetails, IDandiset } from '@/domains/dandi/Dandi.model';
import { Box } from '@mui/material';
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
        <EntityHeader
            title={displayVersion?.name || versionDetails?.name || 'No name'}
            description={versionDetails?.description || 'No description'}
            avatar={
                <Box
                    component="img"
                    src={dandiLogo}
                    alt="DANDI"
                    sx={{ width: '70%', height: '70%', objectFit: 'contain' }}
                />
            }
        >
            <DANDIPageStatsBar dandiset={dandiset} versionDetails={versionDetails} />
        </EntityHeader>
    );
}

export default DANDIPageHeader;
