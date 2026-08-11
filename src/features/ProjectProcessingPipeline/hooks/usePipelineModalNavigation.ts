import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type PipelineModalPage = 'list' | 'summary' | 'edit';

export type PipelineModalSelection = {
    ruleId: string;
    page: PipelineModalPage;
} | null;

function isPipelineModalPage(value: string | null): value is PipelineModalPage {
    return value === 'list' || value === 'summary' || value === 'edit';
}

/** External deep links: `?ruleId=&page=summary` */
export function buildPipelineModalSearch(ruleId: string, page: PipelineModalPage = 'summary'): string {
    return `?${new URLSearchParams({ ruleId, page }).toString()}`;
}

/**
 * URL state for the pipeline app-node modal (`?ruleId=` + `page=list|summary|edit`).
 * Bare `ruleId` without `page` is left alone for processing-scope filters.
 */
function usePipelineModalNavigation() {
    const [searchParams, setSearchParams] = useSearchParams();

    const selection = useMemo((): PipelineModalSelection => {
        const ruleId = searchParams.get('ruleId');
        const page = searchParams.get('page');
        if (!ruleId || !isPipelineModalPage(page)) return null;
        return { ruleId, page };
    }, [searchParams]);

    const open = (ruleId: string, page: PipelineModalPage = 'summary') => {
        setSearchParams((prev) => {
            if (prev.get('ruleId') === ruleId && prev.get('page') === page) return prev;
            const next = new URLSearchParams(prev);
            next.set('ruleId', ruleId);
            next.set('page', page);
            next.delete('appId');
            next.delete('groupId');
            next.delete('edit');
            return next;
        });
    };

    const setPage = (page: PipelineModalPage) => {
        setSearchParams((prev) => {
            const ruleId = prev.get('ruleId');
            if (!ruleId || prev.get('page') === page) return prev;
            const next = new URLSearchParams(prev);
            next.set('page', page);
            return next;
        });
    };

    const close = () => {
        setSearchParams((prev) => {
            if (!['ruleId', 'page', 'appId', 'groupId', 'edit'].some((key) => prev.has(key))) return prev;
            const next = new URLSearchParams(prev);
            next.delete('ruleId');
            next.delete('page');
            next.delete('appId');
            next.delete('groupId');
            next.delete('edit');
            return next;
        });
    };

    return { selection, open, setPage, close };
}

export default usePipelineModalNavigation;
