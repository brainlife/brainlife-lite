import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { Box, Button, FormHelperText, FormLabel, IconButton, TextField } from '@mui/material';
import { IPublicationGroup, IPublicationGroupAuthor } from '@/domains/publication/Publication.model';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { memo } from 'react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import PublicationSettingsAuthorAffiliationMenu from './PublicationSettingsAuthorAffiliationMenu';
import {
    affiliationNamesFor,
    moveItem,
    normalizeAuthor,
    publicationGroupSectionPropsAreEqual,
    removeAffiliationAt,
    summarizeAffiliationNames,
    toggleAuthorAffiliation,
    updateAt,
} from './PublicationSettingsGroups.helpers';
import * as groupStyles from './PublicationSettingsGroups.consts';

type GroupFormState = ReturnType<typeof usePublicationSettingsGroupForm>;

interface PublicationSettingsGroupPeopleProps
    extends Pick<
        GroupFormState,
        'group' | 'affiliationMenuAnchor' | 'setAffiliationMenuAnchor' | 'affiliationMenuKey' | 'setAffiliationMenuKey'
    > {
    groupIndex: number;
    updateGroup: (index: number, patch: Partial<IPublicationGroup>) => void;
}

function PublicationSettingsGroupPeople({
    groupIndex,
    updateGroup,
    group,
    affiliationMenuAnchor,
    setAffiliationMenuAnchor,
    affiliationMenuKey,
    setAffiliationMenuKey,
}: PublicationSettingsGroupPeopleProps) {
    return (
        <EditFormSection title="People" description="Affiliations and authors for this group." showDivider={false}>
            <PageSection layout="dualColumn">
                <Box>
                    <FormLabel>Affiliations</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>Institutions shown with the authors.</FormHelperText>
                </Box>
                <Box>
                    <Box sx={groupStyles.affiliationListSx}>
                        {(group.affiliations || []).map((affiliation, affiliationIndex) => (
                            <Box key={affiliationIndex} sx={groupStyles.affiliationRowSx}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    value={affiliation}
                                    slotProps={{
                                        htmlInput: {
                                            'aria-label': `Affiliation ${affiliationIndex + 1}`,
                                            title: affiliation,
                                            style: groupStyles.affiliationInputStyle,
                                        },
                                    }}
                                    onChange={(e) => {
                                        const affiliations = updateAt(
                                            group.affiliations || [],
                                            affiliationIndex,
                                            e.target.value
                                        );
                                        updateGroup(groupIndex, {
                                            affiliations,
                                        });
                                    }}
                                    sx={{ minWidth: 0 }}
                                />
                                <IconButton
                                    aria-label="Remove affiliation"
                                    size="small"
                                    color="error"
                                    onClick={() =>
                                        updateGroup(groupIndex, removeAffiliationAt(group, affiliationIndex))
                                    }
                                >
                                    <Trash2 size={16} />
                                </IconButton>
                            </Box>
                        ))}
                    </Box>
                    <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        startIcon={<Plus size={16} />}
                        onClick={() =>
                            updateGroup(groupIndex, {
                                affiliations: [...(group.affiliations || []), ''],
                            })
                        }
                    >
                        Affiliation
                    </Button>
                </Box>
                <Box>
                    <FormLabel>Authors</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>Select one or more affiliations for each author.</FormHelperText>
                </Box>
                <Box sx={{ minWidth: 0 }}>
                    <Box sx={(group.authors || []).length > 0 ? groupStyles.authorListSx : undefined}>
                        {(group.authors || []).length > 0 && (
                            <Box sx={groupStyles.authorListHeaderSx} aria-hidden="true">
                                <span />
                                <span>Name</span>
                                <span>Affiliations</span>
                                <span />
                            </Box>
                        )}
                        {(group.authors || []).map((author, authorIndex) => {
                            const normalized = normalizeAuthor(author);
                            const selectedAffiliationNames = affiliationNamesFor(normalized, group.affiliations);
                            const affiliationSummary = summarizeAffiliationNames(selectedAffiliationNames);
                            const authorLabel = normalized.name?.trim() || `author ${authorIndex + 1}`;
                            return (
                                <Box sx={groupStyles.authorRowSx} key={authorIndex}>
                                    <Box sx={groupStyles.authorMoveButtonsSx}>
                                        <Box
                                            component="button"
                                            type="button"
                                            sx={groupStyles.authorIconButtonSx}
                                            aria-label={`Move ${authorLabel} up`}
                                            onClick={() =>
                                                updateGroup(groupIndex, {
                                                    authors: moveItem(group.authors || [], authorIndex, -1),
                                                })
                                            }
                                            disabled={authorIndex === 0}
                                        >
                                            <ChevronUp size={14} />
                                        </Box>
                                        <Box
                                            component="button"
                                            type="button"
                                            sx={groupStyles.authorIconButtonSx}
                                            aria-label={`Move ${authorLabel} down`}
                                            onClick={() =>
                                                updateGroup(groupIndex, {
                                                    authors: moveItem(group.authors || [], authorIndex, 1),
                                                })
                                            }
                                            disabled={authorIndex === (group.authors || []).length - 1}
                                        >
                                            <ChevronDown size={14} />
                                        </Box>
                                    </Box>
                                    <TextField
                                        size="small"
                                        fullWidth
                                        value={normalized.name || ''}
                                        placeholder="Author name"
                                        slotProps={{
                                            htmlInput: {
                                                'aria-label': `Author ${authorIndex + 1} name`,
                                            },
                                        }}
                                        onChange={(e) => {
                                            const authors = updateAt(group.authors || [], authorIndex, {
                                                ...normalized,
                                                name: e.target.value,
                                            });
                                            updateGroup(groupIndex, {
                                                authors,
                                            });
                                        }}
                                        sx={groupStyles.authorNameFieldSx}
                                    />
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        endIcon={<ChevronDown size={14} />}
                                        aria-label={`Affiliations for ${authorLabel}`}
                                        aria-haspopup="true"
                                        aria-expanded={affiliationMenuKey === `${groupIndex}-${authorIndex}`}
                                        title={selectedAffiliationNames.join(', ') || 'No affiliations selected'}
                                        disabled={(group.affiliations || []).length === 0}
                                        onClick={(event) => {
                                            setAffiliationMenuAnchor(event.currentTarget);
                                            setAffiliationMenuKey(`${groupIndex}-${authorIndex}`);
                                        }}
                                        sx={groupStyles.authorAffiliationButtonSx}
                                    >
                                        <Box component="span" sx={groupStyles.authorAffiliationSummarySx}>
                                            {affiliationSummary}
                                        </Box>
                                    </Button>
                                    <PublicationSettingsAuthorAffiliationMenu
                                        anchorEl={affiliationMenuAnchor}
                                        open={affiliationMenuKey === `${groupIndex}-${authorIndex}`}
                                        affiliations={group.affiliations || []}
                                        selectedAffiliations={normalized.aff || []}
                                        onClose={() => {
                                            setAffiliationMenuAnchor(null);
                                            setAffiliationMenuKey(null);
                                        }}
                                        onAffiliationToggle={(affIndex) =>
                                            updateGroup(groupIndex, {
                                                authors: toggleAuthorAffiliation(
                                                    group.authors || [],
                                                    authorIndex,
                                                    affIndex
                                                ),
                                            })
                                        }
                                    />
                                    <IconButton
                                        sx={groupStyles.authorRemoveSx}
                                        aria-label={`Remove ${authorLabel}`}
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                            const authors = [...(group.authors || [])];
                                            authors.splice(authorIndex, 1);
                                            updateGroup(groupIndex, {
                                                authors,
                                            });
                                        }}
                                    >
                                        <Trash2 size={16} />
                                    </IconButton>
                                </Box>
                            );
                        })}
                    </Box>
                    <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        startIcon={<Plus size={16} />}
                        onClick={() =>
                            updateGroup(groupIndex, {
                                authors: [
                                    ...(group.authors || []),
                                    {
                                        name: '',
                                        aff: [],
                                    } as IPublicationGroupAuthor,
                                ],
                            })
                        }
                    >
                        Author
                    </Button>
                </Box>
            </PageSection>
        </EditFormSection>
    );
}

const PEOPLE_GROUP_FIELDS = ['affiliations', 'authors'] as const;

const MemoizedPublicationSettingsGroupPeople = memo(PublicationSettingsGroupPeople, (previous, next) =>
    publicationGroupSectionPropsAreEqual(PEOPLE_GROUP_FIELDS, [], previous, next)
);

export default MemoizedPublicationSettingsGroupPeople;
