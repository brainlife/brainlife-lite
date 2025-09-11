import ExpandableText from '@/components/ExpandableText';
import { projectQueries } from '@/hooks/projectQueries';
import '@features/ProjectOverview/ProjectOverview.styles.css';
import { Box, Chip, Link, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

const ProjectOverviewAccordionItemRelatedArticles = function ProjectOverviewAccordionItemRelatedArticles(props) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));

    const relatedArticles = useMemo(() => {
        if (!data?.relatedPapers) return [];

        return data.relatedPapers;
    }, [data]);

    return (
        <Box>
            <Typography color="grey" variant="body2" mb={2}>
                The following journals/articles are related to this project based on name/description
            </Typography>
            {relatedArticles.length === 0 && (
                <Typography color="warning" mt={2}>
                    No related articles
                </Typography>
            )}
            {relatedArticles.map((article) => {
                const paperYear = new Date(article.publicationDate || '').getFullYear();
                const publishDate = new Date(article.publicationDate || '').toLocaleDateString();

                return (
                    <Box
                        key={article.doi}
                        sx={{ borderLeft: '4px solid', borderColor: 'primary.light', paddingLeft: 2, mb: 2 }}
                    >
                        <Typography color="primary" variant="body1" textTransform="capitalize">
                            {article?.publicationDate ? `[${paperYear}] ` : ''}
                            {article?.title}
                        </Typography>
                        <Typography variant="body1">{article.venue}</Typography>
                        <ExpandableText noOfLines={1} variant="body2" color="grey">
                            {(article?.authors || []).map((author) => author.name).join(', ')}
                        </ExpandableText>
                        <ExpandableText variant="body2">{article.abstract || ''}</ExpandableText>

                        <Box mt="4px" mb="8px">
                            {article?.doi && (
                                <Chip
                                    sx={{
                                        mr: 1,
                                        ':hover': { cursor: 'pointer', color: 'blue', textDecoration: 'underline' },
                                    }}
                                    component={Link}
                                    href={`https://doi.org/${article.doi}`}
                                    target="_blank"
                                    label={`DOI: ${article.doi}`}
                                />
                            )}
                            {article?.publicationDate && <Chip sx={{ mr: 1 }} label={`Published: ${publishDate}`} />}
                        </Box>

                        <Box>
                            {(article?.fields || []).map((tag) => (
                                <Chip
                                    key={tag}
                                    size="small"
                                    sx={{ mb: '4px', mr: '4px' }}
                                    variant="outlined"
                                    label={tag}
                                />
                            ))}
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
};

export default ProjectOverviewAccordionItemRelatedArticles;
