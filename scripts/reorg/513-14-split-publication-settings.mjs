#!/usr/bin/env node
// P6 (#497) PR 14: split the publication settings screen out of Publications into its own PublicationSettings feature. Every file moved here is used only by that screen.
import { movePaths } from './movePaths.mjs';

const from = 'src/features/Publications';
const to = 'src/features/PublicationSettings';

const files = [
    'PublicationSettings.tsx',
    'PublicationSettings.spec.tsx',
    'PublicationSettings.pubform2.css',
    'ontologyTopics.ts',
    'ontologyTopics.spec.ts',
    'publication.consts.ts',
    'publicationDetails.helpers.ts',
    'publicationDetails.helpers.spec.ts',
    'publicationReleases.helpers.ts',
    'publicationReleases.helpers.spec.ts',
    'components/PublicS3PathBrowser.tsx',
    'components/PublicS3PathBrowser.spec.tsx',
    'components/PublicationSettingsAppearance.tsx',
    'components/PublicationSettingsAppearance.css',
    'components/PublicationSettingsDetails.tsx',
    'components/PublicationSettingsGroupData.tsx',
    'components/PublicationSettingsGroupForm.tsx',
    'components/PublicationSettingsGroupMedia.tsx',
    'components/PublicationSettingsGroupMediaInteractive.tsx',
    'components/PublicationSettingsGroupPeople.tsx',
    'components/PublicationSettingsGroupSubjectTabs.tsx',
    'components/PublicationSettingsGroupTabs.tsx',
    'components/PublicationSettingsGroups.tsx',
    'components/PublicationSettingsGroups.spec.tsx',
    'components/PublicationSettingsGroups.css',
    'components/PublicationSettingsGroups.helpers.ts',
    'components/PublicationSettingsGroups.helpers.spec.ts',
    'components/PublicationSettingsRelease.tsx',
    'components/PublicationSettingsReleaseDataObjects.tsx',
    'components/PublicationSettingsReleaseGroupAnalyses.tsx',
    'components/PublicationSettingsReleases.tsx',
    'hooks/usePublicationEdit.tsx',
    'hooks/usePublicationEdit.spec.tsx',
    'hooks/usePublicationSettingsGroupForm.tsx',
];

movePaths(Object.fromEntries(files.map((file) => [`${from}/${file}`, `${to}/${file}`])));
