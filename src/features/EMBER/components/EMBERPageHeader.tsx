import emberLogo from '@/assets/ember.png';
import EntityHeader from '@/components/Layout/EntityHeader';
import { IDandiVersion, IDandiVersionDetails, IDandiset } from '@/domains/dandi/Dandi.model';
import { Box } from '@mui/material';
import EMBERPageStatsBar from './EMBERPageStatsBar';

function EMBERPageHeader({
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
                    src={emberLogo}
                    alt="EMBER"
                    sx={{ width: '70%', height: '70%', objectFit: 'contain' }}
                />
            }
        >
            <EMBERPageStatsBar dandiset={dandiset} versionDetails={versionDetails} />
        </EntityHeader>
    );
}

export default EMBERPageHeader;
