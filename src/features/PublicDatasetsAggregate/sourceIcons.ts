import bossdbLogo from '@/assets/bossdb.png';
import dandiLogo from '@/assets/dandi.png';
import emberLogo from '@/assets/ember.png';
import openneuroLogo from '@/assets/openneuro.png';
import brainlifeLogo from '@/assets/logo.svg';
import { PublicDatasetSource } from './hooks/useGetPublicDatasets';

export const SOURCE_ICONS: Record<PublicDatasetSource, string> = {
    dandi: dandiLogo,
    ember: emberLogo,
    bossdb: bossdbLogo,
    openneuro: openneuroLogo,
    collections: brainlifeLogo,
};
