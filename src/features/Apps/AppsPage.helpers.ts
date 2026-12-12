import { IApp } from '@/domains/app/App.model';

export function isAppAdmin(app: IApp, userId: string | undefined): boolean {
    if (!userId) return false;
    return app.admins?.includes(`${userId}`) ?? false;
}

export function getAppsListPath(app: IApp | undefined, userId: string | undefined): string {
    if (!app) return '/apps?scope=public';
    return `/apps?scope=${isAppAdmin(app, userId) ? 'mine' : 'public'}`;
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
