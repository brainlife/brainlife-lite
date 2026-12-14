import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import { Chip, SvgIconProps } from '@mui/material';
import { LEVEL_WORD, LevelKind } from '@/domains/organization/organizationPath';

const ICON = { center: ApartmentOutlined, lab: ScienceOutlined, project: FolderOutlined };
const COLOR = { center: 'primary', lab: 'info', project: 'secondary' } as const;

/** The same icon for an imaging center, a lab or a project wherever one is named. */
export function LevelIcon({ kind, ...props }: { kind: LevelKind } & SvgIconProps) {
    const Icon = ICON[kind];
    return <Icon fontSize="inherit" color={COLOR[kind]} aria-hidden {...props} />;
}

/** "Imaging center", "Lab" or "Project" with its icon and color; label replaces the word. */
export function LevelChip({ kind, label }: { kind: LevelKind; label?: string }) {
    const Icon = ICON[kind];
    return <Chip size="small" color={COLOR[kind]} icon={<Icon />} label={label ?? LEVEL_WORD[kind]} />;
}
