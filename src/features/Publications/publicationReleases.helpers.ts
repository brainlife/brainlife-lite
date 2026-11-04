export function getPublicationReleaseNameError(releases: ReadonlyArray<{ name?: string }>, index: number): string {
    const name = (releases[index]?.name || '').trim();
    if (!name) return 'Release name is required';

    const normalizedName = name.toLocaleLowerCase();
    const isDuplicate = releases.some((release, releaseIndex) => {
        if (releaseIndex === index) return false;
        return (release.name || '').trim().toLocaleLowerCase() === normalizedName;
    });

    return isDuplicate ? 'Release name already exists' : '';
}
