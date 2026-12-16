import { Box } from '@mui/material';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import * as groupStyles from './PublicationSettingsGroups.consts';

type GroupFormState = ReturnType<typeof usePublicationSettingsGroupForm>;
type ViewerOption = ReturnType<GroupFormState['interactiveViewerOptionsForGroup']>[number];

interface PublicationSettingsGroupViewerOptionProps {
    viewer: ViewerOption;
    onSelect: () => void;
}

export default function PublicationSettingsGroupViewerOption({
    viewer,
    onSelect,
}: PublicationSettingsGroupViewerOptionProps) {
    return (
        <Box component="button" type="button" sx={groupStyles.interactiveViewerOptionSx} onClick={onSelect}>
            {viewer.avatar && (
                <Box component="img" src={viewer.avatar} alt="" sx={groupStyles.interactiveViewerAvatarSx} />
            )}
            <Box component="span" sx={groupStyles.interactiveViewerNameSx}>
                <strong>{viewer.name || viewer.ui}</strong>
                {viewer.desc && (
                    <Box component="small" sx={groupStyles.interactiveViewerDescriptionSx}>
                        {viewer.desc}
                    </Box>
                )}
            </Box>
        </Box>
    );
}
