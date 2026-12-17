import { IPublicationDetail, IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import Markdown from '@/ui/Markdown/Markdown';
import { Box } from '@mui/material';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import { getContactLabel } from './PublicationPagePub2.helpers';

interface PublicationPagePub2OverviewProps {
    publication: IPublicationDetail | null | undefined;
    currentGroup: IPublicationDetailGroup;
    readmeExpanded: boolean;
    onReadmeToggle: () => void;
}

function PublicationPagePub2Overview({
    publication,
    currentGroup,
    readmeExpanded,
    onReadmeToggle,
}: PublicationPagePub2OverviewProps) {
    return (
        <>
            {(currentGroup.desc || currentGroup.readme) && (
                <Box component="section" sx={hero.contentSectionSx}>
                    <Box sx={hero.contentSectionHeaderSx}>
                        <Box component="h3" sx={styles.sectionTitleSx}>
                            About this dataset
                        </Box>
                    </Box>
                    {currentGroup.desc && (
                        <Box component="p" sx={styles.descriptionTextSx}>
                            {currentGroup.desc}
                        </Box>
                    )}
                    {currentGroup.readme && (
                        <>
                            <Box sx={[styles.readmeBlockSx, readmeExpanded && styles.readmeBlockExpandedSx]}>
                                <Markdown markdown={currentGroup.readme || ''} />
                                <Box
                                    aria-hidden="true"
                                    component="span"
                                    sx={[styles.readmeFadeSx, readmeExpanded && styles.readmeFadeExpandedSx]}
                                />
                            </Box>
                            <Box sx={styles.readMoreToggleSx}>
                                <Box component="span" sx={styles.readMoreButtonSx} onClick={onReadmeToggle}>
                                    {readmeExpanded ? 'Collapse' : 'Read More'}
                                </Box>
                            </Box>
                        </>
                    )}
                </Box>
            )}

            <Box component="section" sx={hero.contentSectionSx}>
                <Box sx={hero.contentSectionHeaderSx}>
                    <Box component="h3" sx={styles.sectionTitleSx}>
                        Authors &amp; Affiliations
                    </Box>
                </Box>
                {currentGroup.authors && currentGroup.authors.length > 0 ? (
                    <>
                        <Box sx={styles.authorsInlineSx}>
                            {currentGroup.authors.map((author, index) => {
                                const name = typeof author === 'string' ? author : author?.name || 'Unknown';
                                const aff = typeof author === 'string' ? [] : author.aff || [];
                                return (
                                    <span key={`${name}-${index}`}>
                                        {index > 0 && (
                                            <Box component="span" sx={styles.authorSeparatorSx}>
                                                ,{' '}
                                            </Box>
                                        )}
                                        <Box component="span" sx={styles.authorNameSx}>
                                            {name}
                                        </Box>
                                        {!!aff.length && (
                                            <Box component="sup" sx={styles.authorAffiliationSx}>
                                                {aff.map((item) => item + 1).join(',')}
                                            </Box>
                                        )}
                                    </span>
                                );
                            })}
                        </Box>
                        {!!currentGroup.affiliations?.length && (
                            <Box component="ol" sx={styles.affiliationsKeySx}>
                                {currentGroup.affiliations.map((affiliation, index) => (
                                    <li key={`${affiliation}-${index}`}>{affiliation}</li>
                                ))}
                            </Box>
                        )}
                    </>
                ) : (
                    <Box sx={styles.authorsInlineSx}>
                        {(publication?.authors || []).map((author, index) => (
                            <span key={`${getContactLabel(author)}-${index}`}>
                                {index > 0 && (
                                    <Box component="span" sx={styles.authorSeparatorSx}>
                                        ,{' '}
                                    </Box>
                                )}
                                <Box component="span" sx={styles.authorNameSx}>
                                    {getContactLabel(author)}
                                </Box>
                            </span>
                        ))}
                    </Box>
                )}
                {!!publication?.contributors?.length && (
                    <Box sx={styles.contributorsRowSx}>
                        <Box component="span" sx={styles.contributorsLabelSx}>
                            Contributors:
                        </Box>
                        {publication.contributors.map((contributor, index) => (
                            <span key={`${getContactLabel(contributor)}-${index}`}>
                                {index > 0 && (
                                    <Box component="span" sx={styles.contributorSeparatorSx}>
                                        {' '}
                                        ·{' '}
                                    </Box>
                                )}
                                {getContactLabel(contributor)}
                            </span>
                        ))}
                    </Box>
                )}
            </Box>
        </>
    );
}

export default PublicationPagePub2Overview;
