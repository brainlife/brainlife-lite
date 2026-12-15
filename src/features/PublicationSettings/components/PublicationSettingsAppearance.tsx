import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import type { SystemStyleObject, Theme } from '@mui/system';
import { Box, FormHelperText, FormLabel, Stack, TextField } from '@mui/material';
import { useId } from 'react';

const HERO_GRADIENTS = [
    { key: 'ocean', label: 'Ocean', background: 'linear-gradient(135deg, #0b3d91 0%, #1d6fb8 60%, #46a3d4 100%)' },
    { key: 'crimson', label: 'Crimson', background: 'linear-gradient(135deg, #5b0f1d 0%, #a3142b 60%, #e84855 100%)' },
    {
        key: 'twilight',
        label: 'Twilight',
        background: 'linear-gradient(135deg, #2c1346 0%, #5b2a86 60%, #9d6cd1 100%)',
    },
    { key: 'forest', label: 'Forest', background: 'linear-gradient(135deg, #0e3b1f 0%, #1c7a3f 60%, #5fbd7a 100%)' },
    { key: 'slate', label: 'Slate', background: 'linear-gradient(135deg, #1f2a36 0%, #3a4a5e 60%, #6f8094 100%)' },
];

const swatchGridSx: SystemStyleObject<Theme> = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '10px',
};

const swatchSx: SystemStyleObject<Theme> = {
    position: 'relative',
    height: 56,
    borderRadius: '8px',
    border: '2px solid rgba(255, 255, 255, 0.72)',
    cursor: 'pointer',
    overflow: 'hidden',
    color: '#fff',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.45)',
    fontSize: '0.78rem',
    fontWeight: 600,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '8px 10px',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease, filter 0.15s ease',
    filter: 'saturate(0.9) brightness(0.95)',
    '&:hover': {
        transform: 'translateY(-1px)',
        boxShadow: '0 3px 10px rgba(15, 23, 42, 0.15)',
        filter: 'saturate(1) brightness(1)',
    },
    '&:focus-visible': {
        outline: 'none',
        boxShadow: '0 0 0 3px rgba(29, 45, 66, 0.2), 0 3px 10px rgba(15, 23, 42, 0.18)',
    },
};

const selectedSwatchSx: SystemStyleObject<Theme> = {
    borderColor: '#ffffff',
    boxShadow: '0 0 0 3px #0f172a, 0 0 0 6px #38bdf8',
    transform: 'translateY(-1px) scale(1.01)',
    filter: 'saturate(1.2) brightness(1.05)',
    '&:hover, &:focus-visible': {
        borderColor: '#ffffff',
        boxShadow: '0 0 0 3px #0f172a, 0 0 0 6px #38bdf8',
        transform: 'translateY(-1px) scale(1.01)',
        filter: 'saturate(1.2) brightness(1.05)',
    },
};

const selectedMarkerSx: SystemStyleObject<Theme> = {
    position: 'absolute',
    top: 6,
    right: 6,
    fontSize: '0.65rem',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    fontWeight: 700,
    padding: '2px 6px',
    borderRadius: '999px',
    color: '#0f172a',
    background: '#ffffff',
    textShadow: 'none',
};

const bannerPreviewSx: SystemStyleObject<Theme> = {
    height: 160,
    borderRadius: '8px',
    border: '1px solid #d9e2ef',
    overflow: 'hidden',
    position: 'relative',
    background: '#f3f5f8',
};

const bannerImageSx: SystemStyleObject<Theme> = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center',
    display: 'block',
};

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
                <Box sx={swatchGridSx} role="group" aria-labelledby={heroLabelId}>
                    {HERO_GRADIENTS.map((gradient) => {
                        const selected = heroGradient === gradient.key;
                        return (
                            <Box
                                component="button"
                                key={gradient.key}
                                type="button"
                                sx={{
                                    ...swatchSx,
                                    background: gradient.background,
                                    ...(selected ? selectedSwatchSx : {}),
                                }}
                                aria-pressed={selected}
                                onClick={() => onPublicationChange({ ...publication, heroGradient: gradient.key })}
                            >
                                {gradient.label}
                                {selected && (
                                    <Box component="span" aria-hidden sx={selectedMarkerSx}>
                                        Selected
                                    </Box>
                                )}
                            </Box>
                        );
                    })}
                </Box>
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
                        <Box sx={bannerPreviewSx}>
                            <Box
                                component="img"
                                sx={bannerImageSx}
                                src={resolveBannerImageUrl(bannerImage)}
                                alt=""
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                decoding="async"
                            />
                        </Box>
                    )}
                </Stack>
            </PageSection>
        </EditFormSection>
    );
}

export default PublicationSettingsAppearance;
