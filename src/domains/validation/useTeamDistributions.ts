import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Batch, engineApi } from './validationEngine';

// The team slice shown by a chart: paged teams plus their per-image distributions.
export function useTeamDistributions({
    rows,
    selected,
    comparisonKey,
    pageSize,
    userId,
}: {
    rows: Batch[];
    selected: Batch[];
    comparisonKey: string;
    pageSize: number;
    userId: string | number | undefined;
}) {
    const [pinnedOnly, setPinnedOnly] = useState(false);
    const [page, setPage] = useState(1);
    const source = pinnedOnly && selected.length ? selected : rows;
    const pages = Math.max(1, Math.ceil(source.length / pageSize));
    const currentPage = Math.min(page, pages);
    const sourceKey = source.map((row) => row.id).join(',');
    useEffect(() => {
        setPage(1);
    }, [sourceKey, pageSize]);
    const visible = source.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const ids = visible.map((row) => row.id);
    const query = useQuery({
        queryKey: ['validation-engine', 'distributions', userId, comparisonKey, ids],
        queryFn: ({ signal }) => engineApi.distributions(comparisonKey, ids, signal),
        enabled: !!comparisonKey && !!ids.length,
        retry: false,
        staleTime: 60000,
    });
    return { pinnedOnly, setPinnedOnly, setPage, source, pages, currentPage, visible, query };
}
