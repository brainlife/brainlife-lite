import ConfirmationDialog from '@/components/ConfirmationDialog';
import EditFormSection from '@/components/Layout/EditFormSection';
import { Alert, Box, Stack } from '@mui/material';
import { IPublication, IPublicationDetail, IPublicationGroup } from '@/domains/publication/Publication.model';
import { useCallback, useEffect, useMemo, useState } from 'react';
import PublicationSettingsGroupForm from './PublicationSettingsGroupForm';
import { emptyGroup, moveItem, normalizePublication } from './PublicationSettingsGroups.helpers';
import PublicationSettingsGroupTabs from './PublicationSettingsGroupTabs';
import './PublicationSettingsGroups.css';

interface PublicationSettingsGroupsProps {
    publication: IPublicationDetail;
    onPublicationChange: (publication: IPublicationDetail) => void;
    selectedGroupIndex?: number;
    onSelectedGroupIndexChange?: (groupIndex: number) => void;
    externalGroupNavigation?: boolean;
}

function nextUntitledGroupName(groups: Array<{ name?: string }>) {
    const usedNames = new Set(groups.map((group) => (group.name || '').trim()));
    let number = 1;
    while (usedNames.has(`Untitled group ${number}`)) number += 1;
    return `Untitled group ${number}`;
}

function PublicationSettingsGroups({
    publication,
    onPublicationChange,
    selectedGroupIndex: controlledSelectedGroupIndex,
    onSelectedGroupIndexChange,
    externalGroupNavigation = false,
}: PublicationSettingsGroupsProps) {
    const pub = useMemo(() => normalizePublication(publication), [publication]);
    const [internalSelectedGroupIndex, setInternalSelectedGroupIndex] = useState(0);
    const [groupIndexPendingDeletion, setGroupIndexPendingDeletion] = useState<number | null>(null);

    const groupCount = pub.groups?.length || 0;
    const selectedGroupIndex = controlledSelectedGroupIndex ?? internalSelectedGroupIndex;
    const visibleGroupIndex = groupCount > 0 ? Math.min(selectedGroupIndex, groupCount - 1) : null;

    const setSelectedGroupIndex = useCallback(
        (groupIndex: number) => {
            setInternalSelectedGroupIndex(groupIndex);
            onSelectedGroupIndexChange?.(groupIndex);
        },
        [onSelectedGroupIndexChange]
    );

    const groupPendingDeletion =
        groupIndexPendingDeletion === null ? undefined : pub.groups?.[groupIndexPendingDeletion];

    const updatePublication = (patch: Partial<IPublication>) => {
        onPublicationChange({ ...pub, ...patch } as IPublicationDetail);
    };

    const updateGroup = (index: number, patch: Partial<IPublicationGroup>) => {
        const groups = [...(pub.groups || [])];
        groups[index] = { ...groups[index], ...patch } as unknown as (typeof groups)[number];
        updatePublication({ groups });
    };

    const handleDeleteGroup = (confirmed: boolean) => {
        const groupIndex = groupIndexPendingDeletion;
        setGroupIndexPendingDeletion(null);
        if (!confirmed || groupIndex === null) return;
        const groups = [...(pub.groups || [])];
        groups.splice(groupIndex, 1);
        updatePublication({ groups });
    };

    const handleMoveGroup = (groupIndex: number, delta: number) => {
        const nextIndex = groupIndex + delta;
        if (nextIndex < 0 || nextIndex >= groupCount) return;
        updatePublication({ groups: moveItem(pub.groups || [], groupIndex, delta) });
        if (selectedGroupIndex === groupIndex) setSelectedGroupIndex(nextIndex);
        else if (selectedGroupIndex === nextIndex) setSelectedGroupIndex(groupIndex);
    };

    const handleAddGroup = () => {
        const groups = pub.groups || [];
        setSelectedGroupIndex(groupCount);
        updatePublication({
            groups: [...groups, { ...emptyGroup(), name: nextUntitledGroupName(groups) }],
        });
    };

    useEffect(() => {
        if (groupCount === 0) {
            if (selectedGroupIndex !== 0) setSelectedGroupIndex(0);
            return;
        }
        if (selectedGroupIndex >= groupCount) setSelectedGroupIndex(groupCount - 1);
    }, [groupCount, selectedGroupIndex, setSelectedGroupIndex]);

    return (
        <EditFormSection
            title=""
            description="People, data, and media associated with this publication organized by group."
            showDivider={false}
        >
            <Stack spacing={6} alignItems="stretch" className="pub2-editor">
                <Box className="pub2-editor-section pub2-editor-section--groups">
                    <Stack spacing={2}>
                        {!externalGroupNavigation && (
                            <PublicationSettingsGroupTabs
                                groups={pub.groups || []}
                                selectedGroupIndex={selectedGroupIndex}
                                onSelectGroup={setSelectedGroupIndex}
                                onMoveGroup={handleMoveGroup}
                                onDeleteGroup={setGroupIndexPendingDeletion}
                                onAddGroup={handleAddGroup}
                            />
                        )}

                        {groupCount === 0 && (
                            <Alert severity="info">Add groups to organize your publication into sub-sections.</Alert>
                        )}

                        {visibleGroupIndex !== null && (
                            <PublicationSettingsGroupForm
                                publication={pub}
                                groupIndex={visibleGroupIndex}
                                updateGroup={updateGroup}
                            />
                        )}
                    </Stack>
                </Box>
                {groupIndexPendingDeletion !== null && (
                    <ConfirmationDialog
                        title={`Delete ${groupPendingDeletion?.name || 'this group'}?`}
                        isOpen
                        modalContent="This removes the group and its publication settings. The deletion is not permanent until you save group changes."
                        okButtonText="Delete group"
                        onClose={handleDeleteGroup}
                    />
                )}
            </Stack>
        </EditFormSection>
    );
}

export default PublicationSettingsGroups;
