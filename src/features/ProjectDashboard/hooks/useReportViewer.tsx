import { useCallback, useEffect, useRef, useState } from 'react';
import { reportUrl, useReportTicket } from '@/hooks/useReportTicket';
import type { ReportCell } from './useReports';

/** Tickets last 30 minutes server side; the link's ticket is renewed after this long. */
export const TICKET_REFRESH_MS = 25 * 60 * 1000;

interface Viewer {
    cell: ReportCell;
    /** iframe source; set once, never swapped while the drawer is open so the report does not reload */
    frameUrl: string | null;
    /** href of the "open in new tab" link; renewed in the background */
    linkUrl: string | null;
    issuedAt: number;
}

/** The report drawer's state: ticket requests guarded against out-of-order responses, link ticket kept fresh. */
export function useReportViewer(projectId: string) {
    const { mutateAsync } = useReportTicket();
    const [viewer, setViewer] = useState<Viewer | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const requestId = useRef(0);

    const request = useCallback(
        async (cell: ReportCell) =>
            reportUrl((await mutateAsync({ projectId, datasetId: cell.datasetId as string })).path),
        [mutateAsync, projectId]
    );

    const open = useCallback(
        async (cell: ReportCell) => {
            if (!cell.hasReport || !cell.datasetId) return;
            const id = ++requestId.current;
            setViewer({ cell, frameUrl: null, linkUrl: null, issuedAt: 0 });
            setError(null);
            setPending(true);
            try {
                const url = await request(cell);
                if (id !== requestId.current) return;
                setViewer({ cell, frameUrl: url, linkUrl: url, issuedAt: Date.now() });
            } catch {
                if (id !== requestId.current) return;
                setError('Could not open this report. Try again.');
            } finally {
                if (id === requestId.current) setPending(false);
            }
        },
        [request]
    );

    const close = useCallback(() => {
        requestId.current += 1;
        setViewer(null);
        setPending(false);
        setError(null);
    }, []);

    const cell = viewer?.cell;
    const issuedAt = viewer?.issuedAt ?? 0;
    const hasLink = !!viewer?.linkUrl;
    useEffect(() => {
        if (!cell || !hasLink) return;
        const id = requestId.current;
        const timer = setTimeout(
            () => {
                request(cell)
                    .then((url) => {
                        if (id !== requestId.current) return;
                        setViewer((v) => (v && v.cell === cell ? { ...v, linkUrl: url, issuedAt: Date.now() } : v));
                    })
                    .catch(() => undefined);
            },
            Math.max(0, issuedAt + TICKET_REFRESH_MS - Date.now())
        );
        return () => clearTimeout(timer);
    }, [cell, hasLink, issuedAt, request]);

    return {
        selected: viewer?.cell ?? null,
        frameUrl: viewer?.frameUrl ?? null,
        linkUrl: viewer?.linkUrl ?? null,
        pending,
        error,
        open,
        close,
    };
}
