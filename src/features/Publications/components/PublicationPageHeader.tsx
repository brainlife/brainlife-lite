import { useAuth } from '@/app/AuthContext';
import awsLogo from '@/assets/aws.png';
import Breadcrumbs, { IBreadcrumbItem } from '@/ui/Breadcrumbs';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import { getHeroOverlayGradient } from '@/features/Publications/heroGradient.utils';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Settings } from '@mui/icons-material';
import { Box, Button } from '@mui/material';
import { Calendar, Link as LinkIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import '../PublicationPage.pub2.css';
import { getId } from '@/lib/mongoId';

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
        <Box className="org-hero">
            {heroBannerUrl && (
                <img
                    className="org-hero-bg"
                    src={heroBannerUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                />
            )}
            <Box
                className="org-hero-overlay"
                style={{ background: getHeroOverlayGradient(publication?.heroGradient, !!heroBannerUrl) }}
            />

            <Box className="hero-nav">
                <Box className="hero-nav-inner">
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

            <Box className="hero-body">
                <Box className="hero-body-inner">
                    <Box className="org-title-block">
                        <h1 className="org-name">{publication?.name || 'Untitled publication'}</h1>
                        {!!publication?.desc && <p className="org-subtitle">{publication.desc}</p>}
                        <Box className="org-meta-badges">
                            {!!publication?.doi && (
                                <a
                                    className="meta-badge meta-badge-doi"
                                    href={`https://doi.org/${publication.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <LinkIcon size={13} />
                                    {publication.doi}
                                </a>
                            )}
                            {publishedDate && (
                                <span className="meta-badge">
                                    <Calendar size={13} />
                                    Published {publishedDate}
                                </span>
                            )}
                            {!!publication?.license && <span className="meta-badge">{publication.license}</span>}
                            <a
                                href="https://registry.opendata.aws/apex/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="meta-badge meta-badge-aws"
                            >
                                Powered by <img src={awsLogo} alt="AWS" className="aws-logo-img" />
                            </a>
                            {(publication?.tags || []).map((topic) => (
                                <span className="meta-badge meta-badge-topic" key={topic}>
                                    {topic}
                                </span>
                            ))}
                            {(publication?.ontologyTopics || []).map((topic, index) => (
                                <span
                                    className="meta-badge meta-badge-ontology"
                                    key={`${topic.id}-${index}`}
                                    title={`${topic.ontology ? `[${topic.ontology}] ` : ''}${topic.description || ''}`}
                                >
                                    {topic.label}
                                </span>
                            ))}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default PublicationPageHeader;
