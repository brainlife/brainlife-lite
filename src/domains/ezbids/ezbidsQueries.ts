import axiosInstance from '@/app/axios.config';
import { queryOptions } from '@tanstack/react-query';

// ezBIDS's own API (its sessions), for installs that run ezBIDS with brainlife logins.
// Unset (brainlife.io today): the "Upload Data from ezBIDS" menu item stays unavailable.
export const ezbidsApiUrl = () => import.meta.env.VITE_EZBIDS_API_URL || '';

export interface EzbidsSession {
    _id: string;
    status: string;
    create_date?: string;
    finalize_finish_date?: string;
}

// The user's sessions that ezBIDS has finished converting, newest first.
export async function getFinishedEzbidsSessions(): Promise<EzbidsSession[]> {
    const res = await axiosInstance.get<EzbidsSession[]>(`${ezbidsApiUrl()}sessions`);
    return res.data
        .filter((session) => session.status === 'finished')
        .sort((a, b) => (b.finalize_finish_date ?? '').localeCompare(a.finalize_finish_date ?? ''));
}

export const ezbidsQueries = {
    all: () => ['ezbids'],
    finishedSessions: () =>
        queryOptions({
            queryKey: [...ezbidsQueries.all(), 'finishedSessions'],
            queryFn: getFinishedEzbidsSessions,
            enabled: !!ezbidsApiUrl(),
        }),
};
