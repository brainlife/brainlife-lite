import { useEffect, useRef, useState } from 'react';

export default function useDatasetViewerFocus(selectedDatasetIds: string[]) {
    const [focusedDatasetId, setFocusedDatasetId] = useState<string | null>(null);
    const panelFocusToggleRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const pendingFocusRestoreDatasetIdRef = useRef<string | null>(null);
    const previousFocusedDatasetIdRef = useRef<string | null>(null);

    useEffect(() => {
        if (!focusedDatasetId) return;
        if (!selectedDatasetIds.includes(focusedDatasetId)) {
            setFocusedDatasetId(null);
        }
    }, [focusedDatasetId, selectedDatasetIds]);

    useEffect(() => {
        const previousFocusedId = previousFocusedDatasetIdRef.current;
        if (previousFocusedId && !focusedDatasetId) {
            const restoreId = pendingFocusRestoreDatasetIdRef.current || previousFocusedId;
            const restoreButton = panelFocusToggleRefs.current[restoreId];
            if (restoreButton) {
                restoreButton.focus();
            }
            pendingFocusRestoreDatasetIdRef.current = null;
        }

        previousFocusedDatasetIdRef.current = focusedDatasetId;
    }, [focusedDatasetId]);

    const handlePanelFocusToggle = (datasetId: string) => {
        setFocusedDatasetId((current) => {
            if (current === datasetId) {
                pendingFocusRestoreDatasetIdRef.current = datasetId;
                return null;
            }
            return datasetId;
        });
    };

    const handlePanelFocusToggleRef = (datasetId: string, buttonElement: HTMLButtonElement | null) => {
        panelFocusToggleRefs.current[datasetId] = buttonElement;
    };

    return {
        focusedDatasetId,
        setFocusedDatasetId,
        pendingFocusRestoreDatasetIdRef,
        handlePanelFocusToggle,
        handlePanelFocusToggleRef,
    };
}
