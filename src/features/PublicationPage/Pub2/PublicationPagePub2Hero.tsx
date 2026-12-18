import awsLogo from '@/assets/aws.png';
import Breadcrumbs from '@/ui/Breadcrumbs';
import { IPublicationDetail, IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import { Settings } from '@mui/icons-material';
import { Box, Button } from '@mui/material';
import { Calendar, Link as LinkIcon } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { getHeroOverlayGradient } from '@/features/PublicationPage/heroGradient.utils';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';

interface PublicationPagePub2HeroProps {
    publication: IPublicationDetail | null | undefined;
    publicationId?: string;
    heroBannerUrl: string | undefined;
    isOwner: boolean;
    publicationsListPath: string;
    canEdit: boolean;
    formattedCreateDate: string;
    groups: IPublicationDetailGroup[];
    activeGroupTab: number;
    onGroupTabSelect: (index: number) => void;
}

function PublicationPagePub2Hero({
    publication,
    publicationId,
    heroBannerUrl,
    isOwner,
    publicationsListPath,
    canEdit,
    formattedCreateDate,
    groups,
    activeGroupTab,
    onGroupTabSelect,
}: PublicationPagePub2HeroProps) {
    return (
        <Box sx={styles.heroCoverSx}>
            {heroBannerUrl && (
                <Box
                    component="img"
                    sx={hero.heroBackgroundImageSx}
                    src={heroBannerUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                />
            )}
            <Box
                sx={hero.heroOverlaySx}
                style={{ background: getHeroOverlayGradient(publication?.heroGradient, !!heroBannerUrl) }}
            />

            <Box sx={hero.heroNavSx}>
                <Box sx={hero.heroNavInnerSx}>
                    <Breadcrumbs
                        breadcrumbs={[
                            {
                                name: isOwner ? 'My Publications' : 'Public Publications',
                                path: publicationsListPath,
                            },
                            { name: publication?.name || 'Untitled publication' },
                        ]}
                        sx={{
                            minWidth: 0,
                            '& .MuiLink-root': { color: 'rgba(255, 255, 255, 0.85)' },
                            '& .MuiTypography-root': { color: '#fff' },
                            '& .MuiBreadcrumbs-separator': { color: 'rgba(255, 255, 255, 0.55)' },
                        }}
                    />
                    {canEdit && (
                        <Button
                            component={RouterLink}
                            to={`/publications/${publication?._id || publicationId}/edit`}
                            variant="contained"
                            startIcon={<Settings />}
                            sx={{ flexShrink: 0 }}
                        >
                            Edit
                        </Button>
                    )}
                </Box>
            </Box>

            <Box sx={hero.heroBodySx}>
                <Box sx={hero.heroBodyInnerSx}>
                    <Box sx={hero.heroTitleBlockSx}>
                        <Box component="h1" sx={hero.heroNameSx}>
                            {publication?.name}
                        </Box>
                        {!!publication?.desc && (
                            <Box component="p" sx={hero.heroSubtitleSx}>
                                {publication.desc}
                            </Box>
                        )}
                        <Box sx={hero.heroBadgesSx}>
                            {!!publication?.doi && (
                                <Box
                                    component="a"
                                    sx={hero.metaBadgeDoiSx}
                                    href={`https://doi.org/${publication.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <LinkIcon size={13} />
                                    {publication.doi}
                                </Box>
                            )}
                            {!!publication?.create_date && (
                                <Box component="span" sx={hero.metaBadgeSx}>
                                    <Calendar size={13} />
                                    Published {formattedCreateDate}
                                </Box>
                            )}
                            {!!publication?.license && (
                                <Box component="span" sx={hero.metaBadgeSx}>
                                    {publication.license}
                                </Box>
                            )}
                            <Box
                                component="a"
                                href="https://registry.opendata.aws/apex/"
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={hero.metaBadgeAwsSx}
                            >
                                Powered by <Box component="img" src={awsLogo} alt="AWS" sx={hero.awsLogoSx} />
                            </Box>
                            {(publication?.tags || []).map((topic, index) => (
                                <Box component="span" sx={hero.metaBadgeTopicSx} key={`${topic}-${index}`}>
                                    {topic}
                                </Box>
                            ))}
                            {(publication?.ontologyTopics || []).map((topic, index) => (
                                <Box
                                    component="span"
                                    sx={hero.metaBadgeOntologySx}
                                    key={`${topic.id}-${index}`}
                                    title={`${topic.ontology ? `[${topic.ontology}] ` : ''}${topic.description || ''}`}
                                >
                                    {topic.label}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {!!groups.length && (
                <Box sx={hero.heroTabsSx}>
                    <Box sx={hero.heroTabsInnerSx}>
                        {groups.map((group, index) => (
                            <Box
                                key={`${group.name || 'group'}-${index}`}
                                sx={[styles.orgTabSx, index === activeGroupTab && styles.orgTabActiveSx]}
                                onClick={() => onGroupTabSelect(index)}
                            >
                                {group.name || `Group ${index + 1}`}
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}
        </Box>
    );
}

export default PublicationPagePub2Hero;
