import { CaseScore, MetricGroup } from './validationEngine';

// Never fall back to submission-local numbering, filenames, or array order.
export function benchmarkImageScore(cases: CaseScore[], benchmarkCaseId: string, group: MetricGroup, metric: string) {
    const matches = cases.filter((item) => item.benchmarkCaseId === benchmarkCaseId);
    if (matches.length !== 1) return undefined;
    const value = matches[0].metrics?.[group]?.[metric];
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1 ? value : undefined;
}

export function heatmapColor(value: number) {
    const low = [237, 244, 247],
        high = [35, 76, 114];
    const rgb = low.map((channel, i) => Math.round(channel + (high[i] - channel) * value));
    const luminance = (channels: number[]) =>
        channels.reduce((sum, channel, i) => {
            const v = channel / 255;
            return sum + (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
        }, 0);
    const l = luminance(rgb);
    return {
        backgroundColor: `rgb(${rgb.join(',')})`,
        color: 1.05 / (l + 0.05) > (l + 0.05) / 0.05 ? '#fff' : '#000',
    };
}
