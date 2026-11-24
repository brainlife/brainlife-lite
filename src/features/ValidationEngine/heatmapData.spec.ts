import { heatmapColor, heatmapGradient } from './heatmapData';

const mixPercent = (backgroundColor: string) => Number(backgroundColor.match(/(\d+)%\)$/)![1]);
const lightBrightness = (backgroundColor: string) =>
    backgroundColor
        .match(/\d+/g)!
        .map(Number)
        .reduce((sum, channel) => sum + channel, 0);

describe('heatmapColor', () => {
    it('gets darker as the score rises on a light surface', () => {
        expect(lightBrightness(heatmapColor(1).backgroundColor)).toBeLessThan(
            lightBrightness(heatmapColor(0).backgroundColor)
        );
    });

    it('starts exactly on the theme background in dark mode', () => {
        expect(heatmapColor(0, 'dark').backgroundColor).toContain('var(--mui-palette-background-paper)');
        expect(mixPercent(heatmapColor(0, 'dark').backgroundColor)).toBe(0);
    });

    it('gets brighter as the score rises on a dark surface', () => {
        const percents = [0, 0.25, 0.5, 0.75, 1].map((value) =>
            mixPercent(heatmapColor(value, 'dark').backgroundColor)
        );
        expect(percents).toEqual([...percents].sort((a, b) => a - b));
        expect(percents[4]).toBe(100);
    });

    it('keeps low dark scores close to the background and upper-middle scores bright', () => {
        expect(mixPercent(heatmapColor(0.1, 'dark').backgroundColor)).toBeLessThan(10);
        expect(mixPercent(heatmapColor(0.7, 'dark').backgroundColor)).toBeGreaterThan(80);
    });

    it('keeps readable text on both ends of both ramps', () => {
        expect(heatmapColor(0).color).toBe('#000');
        expect(heatmapColor(1).color).toBe('#fff');
        expect(heatmapColor(0, 'dark').color).toBe('#fff');
        expect(heatmapColor(1, 'dark').color).toBe('#000');
    });
});

describe('heatmapGradient', () => {
    it('runs the light ramp linearly from pale to dark', () => {
        expect(heatmapGradient('light')).toBe(
            'linear-gradient(to right,rgb(240,244,248),rgb(195,210,223),rgb(151,175,197),rgb(106,141,172),rgb(61,106,146))'
        );
    });

    it('starts on the theme background and ends near white in dark mode', () => {
        const stops = heatmapGradient('dark').match(/color-mix\([^)]*\)[^,)]*\)?/g)!;
        expect(stops[0]).toContain('var(--mui-palette-background-paper)');
        expect(heatmapGradient('dark')).toContain('rgb(245,250,255) 100%)');
    });
});
