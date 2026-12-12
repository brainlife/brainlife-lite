/** Above this many subjects a group is drawn as median ±1 SD and ±2 SD only, without individual subjects. */
export const SUMMARY_THRESHOLD = 30;
/** A grouping keeps at most this many groups; the smallest ones are merged into "other". */
export const MAX_GROUPS = 8;
export const MISSING_GROUP = 'missing';
export const OTHER_GROUP = 'other';
export const ALL_GROUP = 'all';
export const GROUP_COLORS = ['#1976d2', '#ed6c02', '#2e7d32', '#9c27b0', '#d32f2f', '#0097a7', '#795548', '#c2185b'];
export const MISSING_COLOR = '#9e9e9e';
/** Columns that name the subject or session rather than describe it. */
export const ID_COLUMNS = new Set(['participant_id', 'subject', 'session_id', 'session']);
