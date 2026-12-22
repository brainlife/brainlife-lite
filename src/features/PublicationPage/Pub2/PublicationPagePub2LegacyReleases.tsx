import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import PublicationPageRelease from '@/features/PublicationPage/components/PublicationPageRelease';

function PublicationPagePub2LegacyReleases({ releases }: { releases: IPublicationDetail['releases'] }) {
    if (!releases?.length) return null;
    return (
        <Box component="section" sx={hero.contentSectionSx}>
            <Box sx={hero.contentSectionHeaderSx}>
                <Box component="h3" sx={styles.sectionTitleSx}>
                    Legacy Releases
                </Box>
            </Box>
            <Box>
                {releases.map((release) => (
                    <PublicationPageRelease key={release._id} {...release} />
                ))}
            </Box>
        </Box>
    );
}

export default PublicationPagePub2LegacyReleases;
