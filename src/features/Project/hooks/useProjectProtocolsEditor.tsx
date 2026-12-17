import { useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { IProject, IProjectProtocolEntry } from '@/domains/project/Project.model';
import { ProtocolScope, protocolQueries } from '@/domains/protocol/protocolQueries';
import useSetProjectProtocols from '@/domains/protocol/useSetProjectProtocols';

const LABEL_RE = /^[A-Za-z0-9 _.-]{1,40}$/;

export interface IProtocolOption {
    id: string;
    name: string;
    scope: ProtocolScope;
    current_version: number;
}

export const MAX_VISIT_TYPES = 20;

export interface IVisitTypeRow {
    /** stable React key, not sent to the server */
    key: string;
    label: string;
    protocol: string;
    version: number;
    name: string;
    usable: boolean;
    versions: number[];
}

const range = (n: number) => Array.from({ length: Math.max(n, 0) }, (_, i) => i + 1);

function useProjectProtocolsEditor(project: IProject) {
    const { data } = useQuery(protocolQueries.byProject(project._id, { usable: true }));
    const save = useSetProjectProtocols(project._id);
    const [draft, setDraft] = useState<IVisitTypeRow[] | null>(null);
    const nextKey = useRef(0);
    const [error, setError] = useState<string | null>(null);

    const options = useMemo<IProtocolOption[]>(
        () =>
            (data?.protocols ?? []).map((p) => ({
                id: p._id,
                name: p.name,
                scope: p.scope,
                current_version: p.current_version,
            })),
        [data]
    );
    const base = useMemo<IVisitTypeRow[]>(
        () =>
            (data?.entries ?? []).map((e, i) => ({
                key: `saved-${i}`,
                label: e.label,
                protocol: e.protocol,
                version: e.version,
                name: e.name ?? '',
                usable: e.usable,
                versions: range(Math.max(e.current_version ?? 0, e.version)),
            })),
        [data]
    );
    const rows = draft ?? base;

    const change = (fn: (rows: IVisitTypeRow[]) => IVisitTypeRow[]) => {
        setError(null);
        setDraft(fn(rows));
    };
    const patch = (i: number, p: Partial<IVisitTypeRow>) =>
        change((r) => r.map((row, j) => (j === i ? { ...row, ...p } : row)));

    const toEntries = (list: IVisitTypeRow[]): IProjectProtocolEntry[] =>
        list.map((r) => ({ label: r.label.trim(), protocol: r.protocol, version: r.version }));
    const dirty = draft !== null && JSON.stringify(toEntries(draft)) !== JSON.stringify(toEntries(base));

    /** true for a row that is on the server exactly as shown (not new, renamed or re-pointed) */
    const isSaved = (i: number) => {
        const row = rows[i];
        const saved = row && base.find((b) => b.key === row.key);
        return (
            !!saved &&
            !!row.label.trim() &&
            saved.label === row.label.trim() &&
            saved.protocol === row.protocol &&
            saved.version === row.version
        );
    };

    const rowErrors = rows.map((r, i): string | null => {
        const label = r.label.trim();
        if (!LABEL_RE.test(label)) return 'Use 1-40 letters, digits, spaces, _ . -';
        if (rows.some((o, j) => j !== i && o.label.trim().toLowerCase() === label.toLowerCase())) {
            return 'Another visit type has this name';
        }
        if (!r.protocol) return 'Choose a protocol';
        return null;
    });

    return {
        options,
        rows,
        canAdd: rows.length < MAX_VISIT_TYPES,
        add: () => {
            if (rows.length >= MAX_VISIT_TYPES) return;
            change((r) => [
                ...r,
                {
                    key: `new-${nextKey.current++}`,
                    label: '',
                    protocol: '',
                    version: 1,
                    name: '',
                    usable: true,
                    versions: [],
                },
            ]);
        },
        rename: (i: number, label: string) => patch(i, { label }),
        selectProtocol: (i: number, id: string) => {
            const o = options.find((x) => x.id === id);
            if (!o) return;
            patch(i, {
                protocol: id,
                name: o.name,
                usable: true,
                version: o.current_version,
                versions: range(o.current_version),
            });
        },
        selectVersion: (i: number, v: number) => patch(i, { version: v }),
        remove: (i: number) => change((r) => r.filter((_, j) => j !== i)),
        rowErrors,
        isSaved,
        dirty,
        error,
        save: async () => {
            if (!dirty || rowErrors.some(Boolean)) return;
            try {
                await save.mutateAsync(toEntries(rows));
                setDraft(null);
                setError(null);
            } catch (err) {
                const msg = isAxiosError(err) ? (err.response?.data as { message?: string })?.message : undefined;
                setError(msg ?? 'Could not save the visit types');
            }
        },
    };
}

export default useProjectProtocolsEditor;
