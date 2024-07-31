import { useEffect } from 'react';
import { Edge, Node, useStore } from 'reactflow';
import { ZOOM_THRESHOLD } from '../ProjectWorkflow.types';

/**
 * I need some sort of singular provider that can trigger callbacks from inside the react flowchart
 */

const FlowchartCallbacks = ({ onZoom }: { onZoom: (isZoomedOut: boolean) => void }) => {
    const showZoomedOutView = useStore((s) => s.transform[2] < ZOOM_THRESHOLD);

    useEffect(() => {
        onZoom(showZoomedOutView);
    }, [onZoom, showZoomedOutView]);

    return <></>;
};

export default FlowchartCallbacks;
