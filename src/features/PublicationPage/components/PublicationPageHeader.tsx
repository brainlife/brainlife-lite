import { useAuth } from '@/app/AuthContext';
import awsLogo from '@/assets/aws.png';
import Breadcrumbs, { IBreadcrumbItem } from '@/ui/Breadcrumbs';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import { getHeroOverlayGradient } from '@/features/PublicationPage/heroGradient.utils';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Settings } from '@mui/icons-material';
import { Box, Button } from '@mui/material';
import { Calendar, Link as LinkIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { getId } from '@/lib/mongoId';
import {
    awsLogoSx,
    heroBackgroundImageSx,
    heroBadgesSx,
    heroBodyInnerSx,
    heroBodySx,
    heroNameSx,
    heroNavInnerSx,
    heroNavSx,
    heroOverlaySx,
    heroSubtitleSx,
    heroSx,
    heroTitleBlockSx,
    metaBadgeAwsSx,
    metaBadgeDoiSx,
    metaBadgeOntologySx,
    metaBadgeSx,
    metaBadgeTopicSx,
} from './PublicationPageHero.consts';

function PublicationPageHeader({
    publication,
    editPath,
    breadcrumbs,
}: {
    publication: IPublicationDetail | null | undefined;
    editPath?: string;
    breadcrumbs: IBreadcrumbItem[];
}) {
    const { auth } = useAuth();
    const { canEdit } = useProjectPrivileges(getId(publication?.project), auth.payload.sub?.toString());
    const heroBannerUrl = useMemo(() => resolveBannerImageUrl(publication?.bannerImage), [publication?.bannerImage]);
    const publishedDate = useMemo(() => {
        if (!publication?.create_date) return undefined;
        const date = new Date(publication.create_date);
        if (Number.isNaN(date.getTime())) return undefined;
        return date.toLocaleDateString();
    }, [publication?.create_date]);

    return (
        <Box sx={heroSx}>
            {heroBannerUrl && (
                <Box
                    component="img"
                    sx={heroBackgroundImageSx}
                    src={heroBannerUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                />
            )}
            <Box
                sx={heroOverlaySx}
                style={{ background: getHeroOverlayGradient(publication?.heroGradient, !!heroBannerUrl) }}
            />

            <Box sx={heroNavSx}>
                <Box sx={heroNavInnerSx}>
                    <Breadcrumbs
                        breadcrumbs={breadcrumbs}
                        sx={{
                            minWidth: 0,
                            '& .MuiLink-root': { color: 'rgba(255, 255, 255, 0.85)' },
                            '& .MuiTypography-root': { color: '#fff' },
                            '& .MuiBreadcrumbs-separator': { color: 'rgba(255, 255, 255, 0.55)' },
                        }}
                    />
                    {canEdit && editPath && (
                        <Button
                            component={RouterLink}
                            to={editPath}
                            variant="contained"
                            startIcon={<Settings />}
                            sx={{ flexShrink: 0 }}
                        >
                            Edit
                        </Button>
                    )}
                </Box>
            </Box>

            <Box sx={heroBodySx}>
                <Box sx={heroBodyInnerSx}>
                    <Box sx={heroTitleBlockSx}>
                        <Box component="h1" sx={heroNameSx}>
                            {publication?.name || 'Untitled publication'}
                        </Box>
                        {!!publication?.desc && (
                            <Box component="p" sx={heroSubtitleSx}>
                                {publication.desc}
                            </Box>
                        )}
                        <Box sx={heroBadgesSx}>
                            {!!publication?.doi && (
                                <Box
                                    component="a"
                                    sx={metaBadgeDoiSx}
                                    href={`https://doi.org/${publication.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <LinkIcon size={13} />
                                    {publication.doi}
                                </Box>
                            )}
                            {publishedDate && (
                                <Box component="span" sx={metaBadgeSx}>
                                    <Calendar size={13} />
                                    Published {publishedDate}
                                </Box>
                            )}
                            {!!publication?.license && (
                                <Box component="span" sx={metaBadgeSx}>
                                    {publication.license}
                                </Box>
                            )}
                            <Box
                                component="a"
                                href="https://registry.opendata.aws/apex/"
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={metaBadgeAwsSx}
                            >
                                Powered by <Box component="img" src={awsLogo} alt="AWS" sx={awsLogoSx} />
                            </Box>
                            {(publication?.tags || []).map((topic) => (
                                <Box component="span" sx={metaBadgeTopicSx} key={topic}>
                                    {topic}
                                </Box>
                            ))}
                            {(publication?.ontologyTopics || []).map((topic, index) => (
                                <Box
                                    component="span"
                                    sx={metaBadgeOntologySx}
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
        </Box>
    );
}

export default PublicationPageHeader;
