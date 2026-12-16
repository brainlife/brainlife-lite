import { IAppMonthlyUsage } from '@/domains/app/appQueries';
import type { IApp, IConfigureAppConfig } from '@/domains/app/App.model';

function toMonthKey(date: Date): string {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/**
 * One entry per calendar month (UTC), oldest first, from the earlier of `since` and the first month
 * with usage through the month of `now`. Months with no usage are 0.
 */
export function fillMonthlyUsage(usage: IAppMonthlyUsage[], since: string | undefined, now: Date): IAppMonthlyUsage[] {
    const byMonth = new Map(usage.map((row) => [row.month, row]));
    const firstMonths = [...byMonth.keys()].sort();
    const sinceDate = since ? new Date(since) : undefined;
    const startKey = [
        firstMonths[0],
        sinceDate && !Number.isNaN(sinceDate.getTime()) ? toMonthKey(sinceDate) : undefined,
    ]
        .filter((key): key is string => !!key)
        .sort()[0];
    const lastKey = toMonthKey(now);
    if (!startKey || startKey > lastKey) return [];

    const [year, month] = startKey.split('-').map(Number);
    const cursor = new Date(Date.UTC(year, month - 1, 1));
    const months: IAppMonthlyUsage[] = [];
    for (;;) {
        const key = toMonthKey(cursor);
        months.push(byMonth.get(key) ?? { month: key, runs: 0, users: 0 });
        if (key === lastKey) break;
        cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
    return months;
}

export function appConfigsAsList(app: IApp): IConfigureAppConfig[] {
    const configsAsList = Object.entries(app.config || {});
    configsAsList.push(
        [
            'preferredResource',
            {
                type: 'preferred-resource',
                default: '',
                optional: true,
                _order: configsAsList.length + 1,
                advanced: true,
            },
        ],
        [
            'githubBranch',
            {
                type: 'github-branch',
                default: app.github_branch || '',
                optional: true,
                _order: configsAsList.length + 2,
                advanced: true,
            },
        ]
    );

    return configsAsList
        .map(([key, value]) => ({
            configKey: key,
            config: value,
            value: value.default,
        }))
        .sort((a, b) => ((a.config._order || 0) > (b.config._order || 0) ? 1 : -1));
}

export function sortAppsByName(apps: IApp[]): IApp[] {
    return [...apps].sort((left, right) => {
        if (!!left.removed !== !!right.removed) {
            return left.removed ? 1 : -1;
        }
        if (!!left.deprecated_by !== !!right.deprecated_by) {
            return left.deprecated_by ? 1 : -1;
        }
        return (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' });
    });
}

export function isAppAdmin(app: IApp, userId: string | undefined): boolean {
    if (!userId) return false;
    return app.admins?.includes(`${userId}`) ?? false;
}

export function getAppsListPath(app: IApp | undefined, userId: string | undefined): string {
    if (!app) return '/apps?scope=public';
    return `/apps?scope=${isAppAdmin(app, userId) ? 'mine' : 'public'}`;
}
