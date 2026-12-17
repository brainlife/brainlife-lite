import DisplayLicenseInfo from '@/ui/DisplayLicenseInfo/DisplayLicenseInfo';
import { IProject } from '@/domains/project/Project.model';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import Markdown from '@/ui/Markdown/Markdown';
import { Box, Button, Typography } from '@mui/material';
import { ChevronRight, Copy, ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as hero from './PublicationPageHero.consts';
import * as styles from './PublicationPageFooter.consts';

interface IDataSourceSummary {
    path?: string;
    dataset_description?: {
        Name?: string;
    };
}

interface PublicationPageFooterProps {
    publication: IPublicationDetail | null | undefined;
    project: IProject | null | undefined;
    apaCitation: string;
    hasGroupReadme: boolean;
    onCopyCitation: () => Promise<void>;
}

function PublicationPageFooter({
    publication,
    project,
    apaCitation,
    hasGroupReadme,
    onCopyCitation,
}: PublicationPageFooterProps) {
    const navigate = useNavigate();
    const [relatedPaperLimit, setRelatedPaperLimit] = useState(3);

    const sortedRelatedPapers = useMemo(
        () =>
            [...(publication?.relatedPapers || [])].sort(
                (left, right) => (right.citationCount || 0) - (left.citationCount || 0)
            ),
        [publication?.relatedPapers]
    );

    const dataSources = useMemo<IDataSourceSummary[]>(() => {
        if (typeof project === 'string') return [];
        return (project?.importedDLDatasets || []) as IDataSourceSummary[];
    }, [project]);

    return (
        <>
            {!!project && (
                <Box sx={styles.projectSectionSx}>
                    <Box sx={hero.footerInnerSx}>
                        <Box sx={hero.footerSectionSx}>
                            <Box component="h5" sx={styles.footerSectionTitleSx}>
                                Project
                            </Box>
                            <Box
                                sx={styles.projectCardSx}
                                role="button"
                                tabIndex={0}
                                onClick={() => {
                                    navigate(`/projects/${project._id}`);
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        navigate(`/projects/${project._id}`);
                                    }
                                }}
                            >
                                {project.avatar && (
                                    <Box
                                        component="img"
                                        src={project.avatar}
                                        alt={project.name}
                                        sx={styles.projectAvatarSx}
                                    />
                                )}
                                <Box sx={styles.projectCardBodySx}>
                                    <Box sx={styles.projectCardNameSx}>{project.name}</Box>
                                    {project.desc && <Box sx={styles.projectCardDescriptionSx}>{project.desc}</Box>}
                                </Box>
                                <Box sx={styles.projectCardChevronSx}>
                                    <ChevronRight size={16} />
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            )}

            <Box sx={hero.footerSx}>
                <Box sx={hero.footerInnerSx}>
                    <Box sx={styles.footerGridSx}>
                        <Box sx={styles.citationLicenseRowSx}>
                            <Box sx={styles.citationFooterSectionSx}>
                                <Box component="h5" sx={styles.footerSectionTitleSx}>
                                    How to Cite
                                </Box>
                                {apaCitation ? (
                                    <Box sx={styles.apaCitationBlockSx}>
                                        <Box component="p" sx={styles.apaCitationTextSx}>
                                            {apaCitation}
                                        </Box>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            startIcon={<Copy size={14} />}
                                            onClick={() => void onCopyCitation()}
                                        >
                                            Copy
                                        </Button>
                                    </Box>
                                ) : (
                                    <Typography variant="body2" color="text.secondary">
                                        No citation available.
                                    </Typography>
                                )}
                            </Box>

                            {publication?.license && (
                                <Box sx={styles.citationFooterSectionSx}>
                                    <Box component="h5" sx={styles.footerSectionTitleSx}>
                                        License
                                    </Box>
                                    <DisplayLicenseInfo licenseId={publication.license} />
                                </Box>
                            )}
                        </Box>

                        <div>
                            {!!publication?.ontologyTopics?.length && (
                                <Box sx={hero.footerSectionSx}>
                                    <Box component="h5" sx={styles.footerSectionTitleSx}>
                                        Topics &amp; Ontology Tags
                                    </Box>
                                    <Box component="p" sx={styles.ontologyTopicsDescriptionSx}>
                                        Structured topics describing this publication&apos;s content, methods, and
                                        scope.
                                    </Box>
                                    <Box sx={styles.ontologyTopicsGridSx}>
                                        {publication.ontologyTopics.map((topic, index) => {
                                            const topicContent = (
                                                <>
                                                    {topic.category && (
                                                        <Box component="span" sx={styles.ontologyTopicCategorySx}>
                                                            {topic.category}
                                                        </Box>
                                                    )}
                                                    <Box component="span" sx={styles.ontologyTopicLabelSx}>
                                                        {topic.label}
                                                    </Box>
                                                </>
                                            );
                                            const topicKey = `${topic.id}-${index}`;
                                            const topicTitle = topic.description || topic.ontology || topic.label;
                                            return /^https?:\/\//i.test(topic.iri || '') ? (
                                                <Box
                                                    component="a"
                                                    sx={styles.ontologyTopicLinkSx}
                                                    href={topic.iri}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title={topicTitle}
                                                    key={topicKey}
                                                >
                                                    {topicContent}
                                                    <ExternalLink size={12} aria-hidden="true" />
                                                </Box>
                                            ) : (
                                                <Box
                                                    component="span"
                                                    sx={styles.ontologyTopicPillSx}
                                                    title={topicTitle}
                                                    key={topicKey}
                                                >
                                                    {topicContent}
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                </Box>
                            )}

                            {!!dataSources.length && (
                                <Box sx={hero.footerSectionSx}>
                                    <Box component="h5" sx={styles.footerSectionTitleSx}>
                                        Data Sources
                                    </Box>
                                    {dataSources.map((source, index) => (
                                        <Box sx={styles.datasourceItemSx} key={`${source?.path || 'source'}-${index}`}>
                                            <strong>{source?.path}</strong>
                                            <br />
                                            <small>{source?.dataset_description?.Name}</small>
                                        </Box>
                                    ))}
                                </Box>
                            )}

                            {!!sortedRelatedPapers.length && (
                                <Box sx={hero.footerSectionSx}>
                                    <Box component="h5" sx={styles.footerSectionTitleSx}>
                                        Related Articles
                                    </Box>
                                    {sortedRelatedPapers.slice(0, relatedPaperLimit).map((paper, index) => (
                                        <Box
                                            sx={styles.datasourceItemSx}
                                            key={`${paper._id || paper.doi || 'paper'}-${index}`}
                                        >
                                            <strong>{paper.title}</strong>
                                            <br />
                                            <small>{paper.venue}</small>
                                            {!!paper.doi && (
                                                <>
                                                    <br />
                                                    <Box
                                                        component="a"
                                                        sx={styles.datasourceLinkSx}
                                                        href={`https://doi.org/${paper.doi}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        DOI: {paper.doi}
                                                    </Box>
                                                </>
                                            )}
                                        </Box>
                                    ))}
                                    {relatedPaperLimit < sortedRelatedPapers.length && (
                                        <Button
                                            sx={{ mt: 1 }}
                                            size="small"
                                            variant="outlined"
                                            onClick={() => setRelatedPaperLimit(sortedRelatedPapers.length)}
                                        >
                                            Show More Related Articles
                                        </Button>
                                    )}
                                </Box>
                            )}

                            {!!publication?.readme && !hasGroupReadme && (
                                <Box sx={hero.footerSectionSx}>
                                    <Box component="h5" sx={styles.footerSectionTitleSx}>
                                        Publication Readme
                                    </Box>
                                    <Markdown markdown={publication.readme} />
                                </Box>
                            )}
                        </div>
                    </Box>
                </Box>
            </Box>
        </>
    );
}

export default PublicationPageFooter;
