import { IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import { ExternalLink } from 'lucide-react';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import PublicationPipelineAppCard from '@/features/PublicationPage/components/PublicationPipelineAppCard';

function PublicationPagePub2PipelinesAndAssets({ currentGroup }: { currentGroup: IPublicationDetailGroup }) {
    return (
        <>
            {!!currentGroup.apps?.length && (
                <Box component="section" sx={hero.contentSectionSx}>
                    <Box sx={hero.contentSectionHeaderSx}>
                        <Box component="h3" sx={styles.sectionTitleSx}>
                            Dataset Pipelines
                        </Box>
                    </Box>
                    <Box sx={styles.pipelineAppsGridSx}>
                        {currentGroup.apps.map((app, index) => {
                            if (!app || typeof app === 'string') return null;
                            return <PublicationPipelineAppCard key={`${app._id}-${index}`} app={app} />;
                        })}
                    </Box>
                </Box>
            )}

            {!!currentGroup.resources?.length && (
                <Box component="section" sx={hero.contentSectionSx}>
                    <Box sx={hero.contentSectionHeaderSx}>
                        <Box component="h3" sx={styles.sectionTitleSx}>
                            Assets
                        </Box>
                    </Box>
                    <Box component="ul" sx={styles.resourcesListSx}>
                        {currentGroup.resources.map((resource, index) => (
                            <li key={`${resource.label || 'resource'}-${index}`}>
                                <Box
                                    component="a"
                                    sx={styles.resourceLinkSx}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink size={14} />
                                    {resource.label || resource.url || `Asset ${index + 1}`}
                                </Box>
                            </li>
                        ))}
                    </Box>
                </Box>
            )}
        </>
    );
}

export default PublicationPagePub2PipelinesAndAssets;
