import { brandColors, chartColors } from '@/app/theme';
import { statusColors } from '@/domains/task/Task.consts';

/** Above this many subjects a group is drawn as median ±1 SD and ±2 SD only, without individual subjects. */
export const SUMMARY_THRESHOLD = 30;
/** A grouping keeps at most this many groups; the smallest ones are merged into "other". */
export const MAX_GROUPS = 8;
export const MISSING_GROUP = 'missing';
export const OTHER_GROUP = 'other';
export const ALL_GROUP = 'all';
/** The app's chart series first (primary, teal, orange, ochre), then more site palette colours for groups 5–8. */
export const GROUP_COLORS = [
    ...chartColors.slice(0, 4),
    brandColors.lightBlue,
    statusColors.success,
    brandColors.red,
    brandColors.blue,
];
/** chartColors' slate gray, for subjects without a value. */
export const MISSING_COLOR = chartColors[4];
/** Columns that name the subject or session rather than describe it. */
export const ID_COLUMNS = new Set(['participant_id', 'subject', 'session_id', 'session']);
