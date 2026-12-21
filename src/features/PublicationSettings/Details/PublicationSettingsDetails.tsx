import { LICENSE_OPTIONS } from '@/ui/DisplayLicenseInfo/DisplayLicenseInfo.types';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import UsersSelector from '@/domains/user/UsersSelector';
import { mergeOntologyTopics, ontologyTopicMatches } from '@/features/PublicationSettings/Details/ontologyTopics';
import {
    contactIdsFor,
    getPublicationDetailsFieldErrors,
    profilesForContacts,
} from '@/features/PublicationSettings/Details/publicationDetails.helpers';
import { userQueries } from '@/domains/user/userQueries';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Autocomplete, Box, FormHelperText, FormLabel, Link, MenuItem, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useId, useMemo } from 'react';
import PublicationSettingsFundingSources from './PublicationSettingsFundingSources';

const MARKDOWN_DOCS_URL =
    'https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax';

function PublicationSettingsDetails({
    publication,
    onPublicationChange,
}: {
    publication: IPublicationDetail;
    onPublicationChange: (publication: IPublicationDetail) => void;
}) {
    const contactIds = useMemo(
        () => contactIdsFor(publication.authors, publication.contributors),
        [publication.authors, publication.contributors]
    );
    const { data: usersData, isLoading: usersAreLoading } = useQuery(userQueries.byIds.ids(contactIds, false));
    const selectedAuthors = useMemo(
        () => profilesForContacts(publication.authors, usersData?.profiles),
        [publication.authors, usersData?.profiles]
    );
    const selectedContributors = useMemo(
        () => profilesForContacts(publication.contributors, usersData?.profiles),
        [publication.contributors, usersData?.profiles]
    );
    const topicOptions = useMemo(
        () => mergeOntologyTopics(publication.ontologyTopics || []),
        [publication.ontologyTopics]
    );
    const tagOptions = publication.tags || [];
    const fundings = publication.fundings || [];
    const fieldErrors = getPublicationDetailsFieldErrors(publication);
    const titleId = useId();
    const subtitleId = useId();
    const tagsId = useId();
    const topicsId = useId();
    const authorsId = useId();
    const contributorsId = useId();
    const readmeId = useId();
    const licenseId = useId();

    const updatePublication = (patch: Partial<IPublicationDetail>) => {
        onPublicationChange({ ...publication, ...patch });
    };

    return (
        <>
            <EditFormSection title="Basic information" description="Name, tags, and topics." showDivider={false}>
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={titleId} required>
                        Title
                    </FormLabel>
                    <TextField
                        id={titleId}
                        fullWidth
                        size="medium"
                        value={publication.name || ''}
                        onChange={(event) => updatePublication({ name: event.target.value })}
                        placeholder="Publication title"
                        required
                        error={!!fieldErrors.title}
                        helperText={fieldErrors.title || undefined}
                    />
                    <FormLabel htmlFor={subtitleId} required>
                        Subtitle
                    </FormLabel>
                    <TextField
                        id={subtitleId}
                        fullWidth
                        size="medium"
                        value={publication.desc || ''}
                        onChange={(event) => updatePublication({ desc: event.target.value })}
                        placeholder="Short description"
                        required
                        multiline
                        minRows={2}
                        error={!!fieldErrors.subtitle}
                        helperText={fieldErrors.subtitle || undefined}
                    />
                    <Box>
                        <FormLabel htmlFor={tagsId}>Free-text tags</FormLabel>
                        <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                            Add tags to organize your publications, and help others find them.
                        </FormHelperText>
                    </Box>
                    <Autocomplete
                        multiple
                        freeSolo
                        fullWidth
                        options={tagOptions}
                        value={publication.tags || []}
                        onChange={(_, nextTags) => updatePublication({ tags: nextTags })}
                        renderInput={(params) => (
                            <TextField {...params} id={tagsId} fullWidth size="medium" placeholder="Add tags" />
                        )}
                    />
                    <Box>
                        <FormLabel htmlFor={topicsId}>Topics & ontology tags</FormLabel>
                        <FormHelperText sx={{ mx: 0 }}>Standardized topics for discovery.</FormHelperText>
                    </Box>
                    <Autocomplete
                        multiple
                        fullWidth
                        options={topicOptions}
                        value={publication.ontologyTopics || []}
                        getOptionLabel={(topic) => topic.label}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        filterOptions={(options, state) =>
                            options.filter((topic) => ontologyTopicMatches(topic, state.inputValue))
                        }
                        onChange={(_, nextTopics) => updatePublication({ ontologyTopics: nextTopics })}
                        renderInput={(params) => (
                            <TextField {...params} id={topicsId} fullWidth size="medium" placeholder="Search topics" />
                        )}
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Authors & contributors"
                description="Publication-wide credits. Group-specific credits are edited with each group."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={authorsId} required>
                        Authors
                    </FormLabel>
                    <UsersSelector
                        id={authorsId}
                        size="medium"
                        placeholder="Select authors"
                        isLoading={usersAreLoading}
                        selectedUsers={selectedAuthors}
                        error={!!fieldErrors.authors}
                        helperText={fieldErrors.authors || undefined}
                        onSelectedUsersChange={(users) => updatePublication({ authors: users })}
                    />
                    <FormLabel htmlFor={contributorsId}>Contributors</FormLabel>
                    <UsersSelector
                        id={contributorsId}
                        size="medium"
                        placeholder="Select contributors"
                        isLoading={usersAreLoading}
                        selectedUsers={selectedContributors}
                        onSelectedUsersChange={(users) => updatePublication({ contributors: users })}
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection title="ReadMe" description="Markdown shown on the publication page." showDivider={false}>
                <PageSection layout="dualColumn">
                    <Box>
                        <FormLabel htmlFor={readmeId}>ReadMe</FormLabel>
                        <FormHelperText sx={{ mx: 0 }}>
                            Supports{' '}
                            <Link href={MARKDOWN_DOCS_URL} target="_blank" rel="noopener noreferrer">
                                GitHub-flavoured markdown
                            </Link>
                            .
                        </FormHelperText>
                    </Box>
                    <TextField
                        id={readmeId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={8}
                        value={publication.readme || ''}
                        onChange={(event) => updatePublication({ readme: event.target.value })}
                        placeholder="Publication readme"
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Licensing & funding"
                description="License and the grants or sponsors that supported this work."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={licenseId}>License</FormLabel>
                    <TextField
                        id={licenseId}
                        select
                        fullWidth
                        size="medium"
                        value={publication.license || ''}
                        onChange={(event) => updatePublication({ license: event.target.value })}
                    >
                        <MenuItem value="">No License</MenuItem>
                        {LICENSE_OPTIONS.map((option) => (
                            <MenuItem key={option.id} value={option.id}>
                                {option.label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <PublicationSettingsFundingSources
                        fundings={fundings}
                        onFundingsChange={(nextFundings) => updatePublication({ fundings: nextFundings })}
                    />
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default PublicationSettingsDetails;
