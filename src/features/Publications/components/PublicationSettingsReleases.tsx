import EditFormSection from '@/components/Layout/EditFormSection';
import { getPublicationReleaseNameError } from '@/features/Publications/publicationReleases.helpers';
import { IPublicationDetail, IPublicationDetailRelease } from '@/domains/publication/Publication.model';
import { Box, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import PublicationSettingsRelease from './PublicationSettingsRelease';

function AddReleaseButton({ onAdd }: { onAdd: () => void }) {
    return (
        <Box>
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={onAdd}>
                Release
            </Button>
        </Box>
    );
}

function PublicationSettingsReleases({
    publication,
    onPublicationChange,
}: {
    publication: IPublicationDetail;
    onPublicationChange: (publication: IPublicationDetail) => void;
}) {
    const releases = publication.releases ?? [];

    const updateRelease = (index: number, patch: Partial<IPublicationDetailRelease>) => {
        onPublicationChange({
            ...publication,
            releases: releases.map((release, releaseIndex) =>
                releaseIndex === index ? { ...release, ...patch } : release
            ),
        });
    };

    const handleAddRelease = () => {
        onPublicationChange({
            ...publication,
            releases: [
                ...releases,
                {
                    name: `Release ${releases.length + 1}`,
                    desc: '',
                    create_date: new Date().toString(),
                    gaarchives: [],
                    removed: false,
                    sets: [],
                },
            ],
        });
    };

    const showAddButtonsAboveList = releases.length > 1;

    return (
        <EditFormSection
            title="Releases"
            description="Manage published versions and archived data."
            showDivider={false}
        >
            {showAddButtonsAboveList && <AddReleaseButton onAdd={handleAddRelease} />}
            {releases.map((release, index) => (
                <PublicationSettingsRelease
                    key={release?._id || index}
                    isLatest={index === releases.length - 1}
                    nameError={getPublicationReleaseNameError(releases, index)}
                    onReleaseChange={(patch) => updateRelease(index, patch)}
                    {...release}
                />
            ))}
            <AddReleaseButton onAdd={handleAddRelease} />
        </EditFormSection>
    );
}

export default PublicationSettingsReleases;
