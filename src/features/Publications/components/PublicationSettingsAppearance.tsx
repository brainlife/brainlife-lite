import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import { resolveBannerImageUrl } from '@features/Publications/bannerImage.utils';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Box, FormHelperText, FormLabel, Stack, TextField } from '@mui/material';
import { useId } from 'react';
import './PublicationSettingsAppearance.css';

const HERO_GRADIENTS = [
    { key: 'ocean', label: 'Ocean' },
    { key: 'crimson', label: 'Crimson' },
    { key: 'twilight', label: 'Twilight' },
    { key: 'forest', label: 'Forest' },
    { key: 'slate', label: 'Slate' },
];

function isSlugValid(slug: string, slugError?: string | null) {
    if (slugError) return false;
    if (!slug) return true;
    return /^[a-zA-Z0-9_-]+$/.test(slug);
}

function PublicationSettingsAppearance({
    publication,
    onPublicationChange,
    slugError,
    onClearSlugError,
}: {
    publication: IPublicationDetail;
    onPublicationChange: (publication: IPublicationDetail) => void;
    slugError?: string | null;
    onClearSlugError?: () => void;
}) {
    const slugId = useId();
    const heroLabelId = useId();
    const bannerId = useId();
    const slug = publication.slug || '';
    const heroGradient = publication.heroGradient || 'ocean';
    const bannerImage = publication.bannerImage || '';
    const slugIsValid = isSlugValid(slug, slugError);

    return (
        <EditFormSection
            title="URL & banner"
            description="Custom URL and banner shown on the publication."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <Box>
                    <FormLabel htmlFor={slugId}>Slug</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>Short name used for your publication's URL.</FormHelperText>
                </Box>
                <TextField
                    id={slugId}
                    fullWidth
                    size="medium"
                    value={slug}
                    placeholder="brainlife-neuroscience"
                    error={!slugIsValid}
                    helperText={
                        slugError
                            ? slugError
                            : !slugIsValid
                              ? 'Only letters, numbers, hyphens (-), and underscores (_) are allowed.'
                              : undefined
                    }
                    onChange={(event) => {
                        onClearSlugError?.();
                        onPublicationChange({ ...publication, slug: event.target.value });
                    }}
                />
                <Box>
                    <FormLabel id={heroLabelId}>Hero Overlay</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>Color wash shown across the publication header.</FormHelperText>
                </Box>
                <div className="gradient-swatch-grid" role="group" aria-labelledby={heroLabelId}>
                    {HERO_GRADIENTS.map((gradient) => {
                        const selected = heroGradient === gradient.key;
                        return (
                            <button
                                key={gradient.key}
                                type="button"
                                className={`gradient-swatch gradient-swatch-${gradient.key}${selected ? ' is-active' : ''}`}
                                aria-pressed={selected}
                                onClick={() => onPublicationChange({ ...publication, heroGradient: gradient.key })}
                            >
                                {gradient.label}
                            </button>
                        );
                    })}
                </div>
                <Box>
                    <FormLabel htmlFor={bannerId}>Banner URL</FormLabel>
                    <FormHelperText sx={{ mx: 0 }}>Image shown behind the publication header.</FormHelperText>
                </Box>
                <Stack spacing={1}>
                    <TextField
                        id={bannerId}
                        fullWidth
                        size="medium"
                        value={bannerImage}
                        onChange={(event) => onPublicationChange({ ...publication, bannerImage: event.target.value })}
                        placeholder="https://example.com/hero.jpg"
                    />
                    {!!bannerImage && (
                        <div className="banner-preview">
                            <img
                                src={resolveBannerImageUrl(bannerImage)}
                                alt=""
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                    )}
                </Stack>
            </PageSection>
        </EditFormSection>
    );
}

export default PublicationSettingsAppearance;
