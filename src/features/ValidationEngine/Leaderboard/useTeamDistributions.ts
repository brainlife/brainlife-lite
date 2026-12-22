import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Batch } from '@/domains/validation/validationEngine';
import { validationEngineQueries } from '@/domains/validation/validationEngineQueries';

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
    const pagingKey = `${sourceKey}|${pageSize}`;
    const [prevPagingKey, setPrevPagingKey] = useState(pagingKey);
    if (prevPagingKey !== pagingKey) {
        setPrevPagingKey(pagingKey);
        setPage(1);
    }
    const visible = source.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const ids = visible.map((row) => row.id);
    const query = useQuery(validationEngineQueries.distributions(userId, comparisonKey, ids));
    return { pinnedOnly, setPinnedOnly, setPage, source, pages, currentPage, visible, query };
}
