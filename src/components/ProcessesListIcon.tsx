import { createLucideIcon } from 'lucide-react';

/**
 * A list icon with a small play badge at the bottom right, used where the UI links to a list of processes.
 * Built with createLucideIcon so it takes the same props and sizing as the native lucide icons.
 */
const ProcessesListIcon = createLucideIcon('processes-list', [
    ['path', { d: 'M3 6h.01', key: 'dot-top' }],
    ['path', { d: 'M3 12h.01', key: 'dot-middle' }],
    ['path', { d: 'M3 18h.01', key: 'dot-bottom' }],
    ['path', { d: 'M8 6h13', key: 'line-top' }],
    ['path', { d: 'M8 12h6', key: 'line-middle' }],
    ['path', { d: 'M8 18h4', key: 'line-bottom' }],
    ['path', { d: 'M16 13.5v8l6.5-4z', fill: 'currentColor', key: 'play' }],
]);

export default ProcessesListIcon;
