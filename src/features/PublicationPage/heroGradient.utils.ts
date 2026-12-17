const HERO_OVERLAY_GRADIENTS: Record<string, { withBanner: string; withoutBanner: string }> = {
    ocean: {
        withBanner: 'linear-gradient(180deg, rgba(8,38,79,0.14) 0%, rgba(7,26,56,0.58) 100%)',
        withoutBanner: 'linear-gradient(180deg, rgba(8,38,79,0.35) 0%, rgba(7,26,56,0.78) 100%)',
    },
    crimson: {
        withBanner: 'linear-gradient(180deg, rgba(92,16,33,0.14) 0%, rgba(42,9,19,0.60) 100%)',
        withoutBanner: 'linear-gradient(180deg, rgba(92,16,33,0.34) 0%, rgba(42,9,19,0.82) 100%)',
    },
    twilight: {
        withBanner: 'linear-gradient(180deg, rgba(48,38,89,0.14) 0%, rgba(16,14,40,0.60) 100%)',
        withoutBanner: 'linear-gradient(180deg, rgba(48,38,89,0.34) 0%, rgba(16,14,40,0.84) 100%)',
    },
    forest: {
        withBanner: 'linear-gradient(180deg, rgba(21,69,53,0.14) 0%, rgba(10,33,27,0.60) 100%)',
        withoutBanner: 'linear-gradient(180deg, rgba(21,69,53,0.34) 0%, rgba(10,33,27,0.84) 100%)',
    },
    slate: {
        withBanner: 'linear-gradient(180deg, rgba(47,65,86,0.14) 0%, rgba(20,26,35,0.60) 100%)',
        withoutBanner: 'linear-gradient(180deg, rgba(47,65,86,0.34) 0%, rgba(20,26,35,0.84) 100%)',
    },
};

export function getHeroOverlayGradient(gradient?: string | null, hasBanner = false): string {
    const selected = HERO_OVERLAY_GRADIENTS[gradient || 'ocean'] || HERO_OVERLAY_GRADIENTS.ocean;
    return hasBanner ? selected.withBanner : selected.withoutBanner;
}
