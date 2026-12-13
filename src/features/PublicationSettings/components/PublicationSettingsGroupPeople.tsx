import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import {
    Box,
    Button,
    Checkbox,
    FormHelperText,
    FormLabel,
    IconButton,
    ListItemText,
    ListSubheader,
    Menu,
    MenuItem,
    TextField,
} from '@mui/material';
import { IPublicationGroup, IPublicationGroupAuthor } from '@/domains/publication/Publication.model';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { memo } from 'react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import { moveItem, publicationGroupSectionPropsAreEqual, updateAt } from './PublicationSettingsGroups.helpers';
import './PublicationSettingsGroups.css';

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
                    <div className="pub2-affiliation-list">
                        {(group.affiliations || []).map((affiliation, affiliationIndex) => (
                            <div key={affiliationIndex} className="pub2-affiliation-row">
                                <TextField
                                    size="small"
                                    fullWidth
                                    value={affiliation}
                                    slotProps={{
                                        htmlInput: {
                                            'aria-label': `Affiliation ${affiliationIndex + 1}`,
                                            title: affiliation,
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
                                    onClick={() => {
                                        const affiliations = [...(group.affiliations || [])];
                                        affiliations.splice(affiliationIndex, 1);
                                        const authors = (group.authors || []).map((author) => {
                                            const normalized: IPublicationGroupAuthor =
                                                typeof author === 'string'
                                                    ? {
                                                          name: author,
                                                          aff: [],
                                                      }
                                                    : author;
                                            return {
                                                ...normalized,
                                                aff: (normalized.aff || [])
                                                    .filter((idx) => idx !== affiliationIndex)
                                                    .map((idx) => (idx > affiliationIndex ? idx - 1 : idx)),
                                            };
                                        });
                                        updateGroup(groupIndex, {
                                            affiliations,
                                            authors,
                                        });
                                    }}
                                >
                                    <Trash2 size={16} />
                                </IconButton>
                            </div>
                        ))}
                    </div>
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
                    <div className={(group.authors || []).length > 0 ? 'pub2-author-list' : undefined}>
                        {(group.authors || []).length > 0 && (
                            <div className="pub2-author-list-header" aria-hidden="true">
                                <span />
                                <span>Name</span>
                                <span>Affiliations</span>
                                <span />
                            </div>
                        )}
                        {(group.authors || []).map((author, authorIndex) => {
                            const normalized: IPublicationGroupAuthor =
                                typeof author === 'string' ? { name: author, aff: [] } : author;
                            const selectedAffiliationNames = (normalized.aff || []).map((affiliationIndex) => {
                                const name = group.affiliations?.[affiliationIndex];
                                return name?.trim() || `Affiliation ${affiliationIndex + 1}`;
                            });
                            const affiliationSummary =
                                selectedAffiliationNames.length === 0
                                    ? 'No affiliations'
                                    : selectedAffiliationNames.length === 1
                                      ? selectedAffiliationNames[0]
                                      : `${selectedAffiliationNames.length} affiliations`;
                            const authorLabel = normalized.name?.trim() || `author ${authorIndex + 1}`;
                            return (
                                <div className="pub2-author-row" key={authorIndex}>
                                    <div className="pub2-author-move-buttons">
                                        <button
                                            type="button"
                                            className="pub2-icon-btn"
                                            aria-label={`Move ${authorLabel} up`}
                                            onClick={() =>
                                                updateGroup(groupIndex, {
                                                    authors: moveItem(group.authors || [], authorIndex, -1),
                                                })
                                            }
                                            disabled={authorIndex === 0}
                                        >
                                            <ChevronUp size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            className="pub2-icon-btn"
                                            aria-label={`Move ${authorLabel} down`}
                                            onClick={() =>
                                                updateGroup(groupIndex, {
                                                    authors: moveItem(group.authors || [], authorIndex, 1),
                                                })
                                            }
                                            disabled={authorIndex === (group.authors || []).length - 1}
                                        >
                                            <ChevronDown size={14} />
                                        </button>
                                    </div>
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
                                        sx={{ minWidth: 0 }}
                                    />
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        endIcon={<ChevronDown size={14} />}
                                        className="pub2-author-affiliation-button"
                                        aria-label={`Affiliations for ${authorLabel}`}
                                        aria-haspopup="true"
                                        aria-expanded={affiliationMenuKey === `${groupIndex}-${authorIndex}`}
                                        title={selectedAffiliationNames.join(', ') || 'No affiliations selected'}
                                        disabled={(group.affiliations || []).length === 0}
                                        onClick={(event) => {
                                            setAffiliationMenuAnchor(event.currentTarget);
                                            setAffiliationMenuKey(`${groupIndex}-${authorIndex}`);
                                        }}
                                        sx={{
                                            width: '100%',
                                            minWidth: 0,
                                            justifyContent: 'space-between',
                                            textTransform: 'none',
                                            fontWeight: 500,
                                        }}
                                    >
                                        <span className="pub2-author-affiliation-summary">{affiliationSummary}</span>
                                    </Button>
                                    <Menu
                                        anchorEl={affiliationMenuAnchor}
                                        open={affiliationMenuKey === `${groupIndex}-${authorIndex}`}
                                        onClose={() => {
                                            setAffiliationMenuAnchor(null);
                                            setAffiliationMenuKey(null);
                                        }}
                                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                                        slotProps={{
                                            paper: {
                                                sx: {
                                                    width: 'min(420px, calc(100vw - 24px))',
                                                    maxHeight: 320,
                                                    mt: 0.5,
                                                    border: 1,
                                                    borderColor: 'divider',
                                                    '&.MuiPaper-rounded': { borderRadius: 2 },
                                                },
                                            },
                                            list: { sx: { py: 0.5 } },
                                        }}
                                    >
                                        <ListSubheader
                                            disableSticky
                                            sx={{
                                                bgcolor: 'transparent',
                                                lineHeight: '32px',
                                                fontSize: '0.75rem',
                                                color: 'text.secondary',
                                            }}
                                        >
                                            Select affiliations
                                        </ListSubheader>
                                        {(group.affiliations || []).map((affiliation, affIndex) => {
                                            const affiliationLabel =
                                                affiliation.trim() || `Affiliation ${affIndex + 1}`;
                                            const isSelected = (normalized.aff || []).includes(affIndex);
                                            return (
                                                <MenuItem
                                                    key={affIndex}
                                                    role="menuitemcheckbox"
                                                    aria-checked={isSelected}
                                                    selected={isSelected}
                                                    onClick={() => {
                                                        const current = (normalized.aff || []).map(String);
                                                        const value = String(affIndex);
                                                        const selectedValues = current.includes(value)
                                                            ? current.filter((item) => item !== value)
                                                            : [...current, value];
                                                        const authors = updateAt(group.authors || [], authorIndex, {
                                                            ...normalized,
                                                            aff: selectedValues.map(Number).sort((a, b) => a - b),
                                                        });
                                                        updateGroup(groupIndex, {
                                                            authors,
                                                        });
                                                    }}
                                                    sx={{ gap: 1, py: 0.75, alignItems: 'center' }}
                                                >
                                                    <Checkbox
                                                        size="small"
                                                        color="primary"
                                                        checked={isSelected}
                                                        tabIndex={-1}
                                                        disableRipple
                                                        sx={{ p: 0.5 }}
                                                    />
                                                    <ListItemText
                                                        primary={affiliationLabel}
                                                        sx={{ my: 0 }}
                                                        slotProps={{
                                                            primary: {
                                                                variant: 'body2',
                                                                noWrap: true,
                                                                title: affiliationLabel,
                                                            },
                                                        }}
                                                    />
                                                </MenuItem>
                                            );
                                        })}
                                    </Menu>
                                    <IconButton
                                        className="pub2-author-remove"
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
                                </div>
                            );
                        })}
                    </div>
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
