import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { ITask } from '@/models/Instance.model';
import { Dialog, DialogContent, DialogTitle, IconButton, Skeleton, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Node } from 'reactflow';
import type { IProcessEditorAppNodeData, IProcessEditorDataNodeData } from '../processEditor.types';
import ProcessEditorNodeModalApp from './ProcessEditorNodeModalApp';
import ProcessEditorNodeModalData from './ProcessEditorNodeModalData';

function ProcessEditorNodeModal({
    isOpen,
    onClose,
    nodes,
    tasksById,
}: {
    isOpen: boolean;
    onClose: () => void;
    nodes: Node[];
    tasksById: Map<string, ITask>;
}) {
    const { processEditorNodeId } = useProjectProcessingNavigation();

    const selectedNode = useMemo(
        () => nodes.find((node) => node.id === processEditorNodeId),
        [nodes, processEditorNodeId]
    );

    const isAppNode = selectedNode?.type === FlowchartNodeType.ProcessEditorAppNode;
    const isDataNode = selectedNode?.type === FlowchartNodeType.ProcessEditorDataNode;
    const appNodeData = isAppNode ? (selectedNode.data as IProcessEditorAppNodeData) : null;
    const dataNodeData = isDataNode ? (selectedNode.data as IProcessEditorDataNodeData) : null;

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
            {!selectedNode ? (
                <>
                    <DialogTitle sx={{ pr: 6 }}>
                        <Skeleton width="60%" />
                    </DialogTitle>
                    <DialogContent dividers>
                        <Skeleton width="100%" height={240} sx={{ transform: 'none' }} />
                    </DialogContent>
                </>
            ) : isAppNode && appNodeData ? (
                <ProcessEditorNodeModalApp key={processEditorNodeId} data={appNodeData} />
            ) : isDataNode && dataNodeData ? (
                <ProcessEditorNodeModalData key={processEditorNodeId} data={dataNodeData} tasksById={tasksById} />
            ) : (
                <>
                    <DialogTitle sx={{ pr: 6 }}>
                        <Typography color="error">Could not load this node</Typography>
                    </DialogTitle>
                    <DialogContent dividers />
                </>
            )}
            <IconButton
                onMouseDown={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onClose();
                }}
                size="small"
                color="error"
                sx={{ position: 'absolute', right: 12, top: 12 }}
            >
                <XIcon />
            </IconButton>
        </Dialog>
    );
}

export default ProcessEditorNodeModal;
