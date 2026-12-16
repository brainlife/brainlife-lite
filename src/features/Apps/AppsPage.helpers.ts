import { IApp } from '@/domains/app/App.model';

export function isAppAdmin(app: IApp, userId: string | undefined): boolean {
    if (!userId) return false;
    return app.admins?.includes(`${userId}`) ?? false;
}

export function getAppsListPath(app: IApp | undefined, userId: string | undefined): string {
    if (!app) return '/apps?scope=public';
    return `/apps?scope=${isAppAdmin(app, userId) ? 'mine' : 'public'}`;
}
