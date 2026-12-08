import { IApp } from '@/models/App.model';

export function getAppLabel(app: IApp): string {
    return app.name || app._id || 'Unknown app';
}
