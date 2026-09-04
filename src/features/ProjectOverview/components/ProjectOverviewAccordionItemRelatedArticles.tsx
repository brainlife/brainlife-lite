import ExpandableText from '@/components/ExpandableText';
import { IProject, IRelatedPaper } from '@/models/Project.model';
import { Box, Chip, Divider, Link, Stack, Typography } from '@mui/material';

function RelatedArticleItem({ article }: { article: IRelatedPaper }) {
    const hasPublishDate = !!article.publicationDate;
    const paperYear = hasPublishDate ? new Date(article.publicationDate!).getFullYear() : undefined;
    const publishDate = hasPublishDate ? new Date(article.publicationDate!).toLocaleDateString() : undefined;
    const authors = (article.authors || [])
        .map((author) => author.name)
        .filter(Boolean)
        .join(', ');

    return (
        <Box>
            <Typography
                variant="body2"
                sx={{ fontWeight: 600, lineHeight: 1.4, color: 'text.primary', textTransform: 'capitalize' }}
            >
                {paperYear != null ? `[${paperYear}] ` : ''}
                {article.title}
            </Typography>

            {(article.venue || article.doi || publishDate) && (
                <Stack alignItems="flex-start" sx={{ mt: 0.25 }}>
                    {article.venue && (
                        <Typography variant="caption" color="text.secondary">
                            {article.venue}
                        </Typography>
                    )}
                    {article.doi && (
                        <Link
                            href={`https://doi.org/${article.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                            variant="caption"
                            color="text.secondary"
                        >
                            DOI: {article.doi}
                        </Link>
                    )}
                    {publishDate && (
                        <Typography variant="caption" color="text.secondary">
                            Published {publishDate}
                        </Typography>
                    )}
                </Stack>
            )}

            {authors && (
                <ExpandableText
                    noOfLines={1}
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.25, fontStyle: 'italic' }}
                >
                    {authors}
                </ExpandableText>
            )}

            {article.abstract && (
                <ExpandableText noOfLines={2} variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                    {article.abstract}
                </ExpandableText>
            )}

            {(article.fields || []).length > 0 && (
                <Box sx={{ mt: 0.75, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {(article.fields || []).map((tag) => (
                        <Chip key={tag} size="small" variant="outlined" label={tag} sx={{ height: 20, fontSize: 11 }} />
                    ))}
                </Box>
            )}
        </Box>
    );
}

function ProjectOverviewAccordionItemRelatedArticles({ project }: { project: IProject }) {
    const relatedArticles = project.relatedPapers || [];

    if (relatedArticles.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No related articles
            </Typography>
        );
    }

    return (
        <Stack spacing={2} divider={<Divider flexItem />}>
            {relatedArticles.map((article) => (
                <RelatedArticleItem key={article._id || article.doi || article.title} article={article} />
            ))}
        </Stack>
    );
}

export default ProjectOverviewAccordionItemRelatedArticles;
