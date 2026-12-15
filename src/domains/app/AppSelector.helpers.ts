import { IApp } from '@/domains/app/App.model';

export function getAppLabel(app: IApp): string {
    return app.name || app._id || 'Unknown app';
}
