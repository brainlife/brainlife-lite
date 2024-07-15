import {
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Badge,
    Box,
    Heading,
    Link,
    Text,
} from '@chakra-ui/react';
import { forwardRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import ExpandableText from '@components/ExpandableText';
import useGetProjectById from '@hooks/useGetProjectById';
import '@features/ProjectOverfview/ProjectOverview.styles.css';

const ProjectOverviewAccordionItemRelatedArticles = forwardRef(function ProjectOverviewAccordionItemRelatedArticles(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

    const relatedArticles = useMemo(() => {
        if (!data?.relatedPapers) return [];

        return data.relatedPapers;
    }, [data]);

    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1} py="2">
                    <Heading size="md" color="primary" textAlign="left" mb="1">
                        Related Articles ({relatedArticles.length})
                    </Heading>
                    <Text fontSize="sm" color={relatedArticles.length > 0 ? 'muted' : 'warning'} textAlign="left">
                        {relatedArticles.length > 0 ? (
                            <>The following journals/articles are related to this project based on name/description</>
                        ) : (
                            <>No related journal/articles found based on name/description</>
                        )}
                    </Text>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
                <Box>
                    {relatedArticles.length === 0 && (
                        <Text fontSize="sm" color="warning" textAlign="left" mt="4">
                            No related articles
                        </Text>
                    )}
                    {relatedArticles.map((article) => {
                        const paperYear = new Date(article.publicationDate || '').getFullYear();
                        const publishDate = new Date(article.publicationDate || '').toLocaleDateString();

                        return (
                            <Box mb="6" key={article.doi}>
                                <Heading color="primary" size="sm">
                                    {article?.publicationDate ? `[${paperYear}] ` : ''}
                                    {article?.title}
                                </Heading>
                                <Text color="muted" fontSize="sm">
                                    {(article?.authors || []).map((author) => author.name).join(', ')}
                                </Text>
                                <ExpandableText noOfLines={3} text={article?.abstract || ''}></ExpandableText>

                                <Box my="1">
                                    {article?.venue && (
                                        <Badge fontSize="sm" mb="1" mr="1" colorScheme="secondary">
                                            {article.venue}
                                        </Badge>
                                    )}
                                    {article?.doi && (
                                        <Badge
                                            as={Link}
                                            href={`https://doi.org/${article.doi}`}
                                            target="_blank"
                                            fontSize="sm"
                                            mb="1"
                                            mr="1"
                                            colorScheme="primary"
                                        >
                                            DOI: {article.doi}
                                        </Badge>
                                    )}
                                    {article?.publicationDate && (
                                        <Badge fontSize="sm" mb="1" mr="1" colorScheme="blue">
                                            Published: {publishDate}
                                        </Badge>
                                    )}
                                </Box>

                                <Box mt="1">
                                    {(article?.fields || []).map((tag) => (
                                        <Badge mb="1" mr="1" key={tag} colorScheme="gray">
                                            {tag}
                                        </Badge>
                                    ))}
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemRelatedArticles;
