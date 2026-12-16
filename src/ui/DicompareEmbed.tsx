import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Link } from '@mui/material';
import {
    dicompareBaseUrl,
    loadDicompareRenderer,
    reportAcquisitionStubs,
    reportResultsForDisplay,
} from './DicompareEmbed.helpers';

export type DicompareView =
    | { kind: 'schema'; schema: unknown; name: string; version: number; basedOn?: unknown }
    | { kind: 'report'; schema: unknown; complianceResults: unknown[] };

interface DicompareEmbedProps {
    /** Pass a memoised value (useMemo): the effect re-renders whenever its identity changes. */
    view: DicompareView;
}

export function DicompareEmbed({ view }: DicompareEmbedProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [failed, setFailed] = useState(false);
    const base = dicompareBaseUrl(import.meta.env.VITE_DICOMPARE_URL);

    useEffect(() => {
        let cancelled = false;
        setFailed(false);
        const name = view.kind === 'schema' ? 'DicompareSchemaRenderer' : 'DicompareReportRenderer';
        loadDicompareRenderer(base, name)
            .then((renderer) => {
                if (cancelled || !containerRef.current) return;
                if (view.kind === 'schema') {
                    renderer.render(containerRef.current, {
                        schema: view.schema,
                        name: view.name,
                        version: view.version,
                        basedOn: view.basedOn,
                    });
                } else {
                    renderer.render(containerRef.current, {
                        acquisitions: reportAcquisitionStubs(view.complianceResults),
                        complianceResults: reportResultsForDisplay(view.complianceResults),
                        schema: view.schema,
                    });
                }
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });
        const el = containerRef.current;
        return () => {
            cancelled = true;
            el?.replaceChildren();
        };
    }, [base, view]);

    if (failed) {
        return (
            <Alert severity="info">
                The dicompare viewer could not be loaded.{' '}
                <Link href={base} target="_blank" rel="noopener">
                    Open dicompare
                </Link>
            </Alert>
        );
    }
    return <Box ref={containerRef} />;
}
