import { CaseScore, MetricGroup } from '@/domains/validation/validationEngine';

// Never fall back to submission-local numbering, filenames, or array order.
export function benchmarkImageScore(cases: CaseScore[], benchmarkCaseId: string, group: MetricGroup, metric: string) {
    const matches = cases.filter((item) => item.benchmarkCaseId === benchmarkCaseId);
    if (matches.length !== 1) return undefined;
    const value = matches[0].metrics?.[group]?.[metric];
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1 ? value : undefined;
}

type Scheme = 'light' | 'dark';

const LIGHT_RAMP = { low: [240, 244, 248], high: [61, 106, 146] }; // to appPrimary #3d6a92
// Dark mode starts from the card background itself (background.paper, #1e252e) and blends toward near-white.
const DARK_PAPER = [30, 37, 46];
const DARK_HIGH = [245, 250, 255];
const PAPER_VAR = 'var(--mui-palette-background-paper)';
// Dark mode holds low scores at the background, then rises quickly so upper-middle scores are already bright.
const DARK_FULL_BRIGHT_AT = 0.85;

// 0 → 1 share of the bright end blended into the background.
function darkIntensity(value: number) {
    const t = Math.min(value / DARK_FULL_BRIGHT_AT, 1);
    return t * t * (3 - 2 * t);
}

function mix(from: number[], to: number[], amount: number) {
    return from.map((channel, i) => Math.round(channel + (to[i] - channel) * amount));
}

function cssColor(value: number, scheme: Scheme) {
    if (scheme === 'light') return `rgb(${mix(LIGHT_RAMP.low, LIGHT_RAMP.high, value).join(',')})`;
    // color-mix against the theme variable keeps the low end exactly on the live background
    return `color-mix(in srgb,${PAPER_VAR},rgb(${DARK_HIGH.join(',')}) ${Math.round(darkIntensity(value) * 100)}%)`;
}

// Approximate channels, used only to pick readable text.
function channelsFor(value: number, scheme: Scheme) {
    return scheme === 'light'
        ? mix(LIGHT_RAMP.low, LIGHT_RAMP.high, value)
        : mix(DARK_PAPER, DARK_HIGH, darkIntensity(value));
}

export function heatmapGradient(scheme: Scheme) {
    const stops = [0, 0.25, 0.5, 0.75, 1].map((value) => cssColor(value, scheme));
    return `linear-gradient(to right,${stops.join(',')})`;
}

export function heatmapColor(value: number, scheme: Scheme = 'light') {
    const luminance = (channels: number[]) =>
        channels.reduce((sum, channel, i) => {
            const v = channel / 255;
            return sum + (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
        }, 0);
    const l = luminance(channelsFor(value, scheme));
    return {
        backgroundColor: cssColor(value, scheme),
        color: 1.05 / (l + 0.05) > (l + 0.05) / 0.05 ? '#fff' : '#000',
    };
}
