const DAY = 24 * 60 * 60 * 1000;

/** Explicit UTC ticks keep short histories readable without repeating date-only labels. */
export function historyTimeAxis(dates: Date[], compact = false) {
    const times = dates.map((date) => date.getTime()).filter(Number.isFinite);
    const first = times.length ? Math.min(...times) : undefined;
    const last = times.length ? Math.max(...times) : undefined;
    const span = first === undefined || last === undefined ? 0 : last - first;
    const tickCount = compact ? 2 : 3;
    const daily = span >= 2 * DAY;
    const includeYear =
        first !== undefined &&
        last !== undefined &&
        new Date(first).getUTCFullYear() !== new Date(last).getUTCFullYear();
    let ticks: number[] = [];
    if (first !== undefined && last !== undefined) {
        if (span === 0) ticks = [first];
        else if (daily) {
            const firstDay = Math.ceil(first / DAY);
            const lastDay = Math.floor(last / DAY);
            const count = Math.min(tickCount, lastDay - firstDay + 1);
            ticks = Array.from(
                { length: count },
                (_, index) => (firstDay + Math.round((index * (lastDay - firstDay)) / (count - 1))) * DAY
            );
        } else {
            const count = Math.min(tickCount, span + 1);
            ticks = Array.from({ length: count }, (_, index) => Math.round(first + (index * span) / (count - 1)));
        }
    }
    const formatTick = (date: Date) =>
        date.toLocaleString('en-US', {
            timeZone: 'UTC',
            month: 'short',
            day: 'numeric',
            ...(includeYear ? { year: 'numeric' as const } : {}),
            ...(!daily
                ? {
                      hour: '2-digit' as const,
                      minute: '2-digit' as const,
                      hourCycle: 'h23' as const,
                      ...(span < 120000 ? { second: '2-digit' as const } : {}),
                      ...(span > 0 && span < 2000 ? { fractionalSecondDigits: 3 as const } : {}),
                  }
                : {}),
        });
    return {
        // A single result needs room around its marker, but only its actual completion is labeled.
        min: first === undefined ? undefined : new Date(first - (span === 0 ? 3600000 : 0)),
        max: last === undefined ? undefined : new Date(last + (span === 0 ? 3600000 : 0)),
        ticks: ticks.map((time) => new Date(time)),
        formatTick,
    };
}
