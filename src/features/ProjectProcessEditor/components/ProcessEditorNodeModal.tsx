import {
    PROCESS_EDITOR_APP_NODE_TYPE,
    PROCESS_EDITOR_DATA_NODE_TYPE,
} from '@/domains/instance/useProcessEditorGraph.defs';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import { ITask } from '@/domains/instance/Instance.model';
import { Dialog, DialogContent, DialogTitle, IconButton, Skeleton, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Node } from 'reactflow';
import type { IProcessEditorAppNodeData, IProcessEditorDataNodeData } from '@/domains/instance/ProcessGraph.model';
import ProcessEditorNodeModalApp from './ProcessEditorNodeModalApp';
import ProcessEditorNodeModalData from './ProcessEditorNodeModalData';

function ProcessEditorNodeModalContent({
    selectedNode,
    tasksById,
}: {
    selectedNode: Node | undefined;
    tasksById: Map<string, ITask>;
}) {
    if (!selectedNode) {
        return (
            <>
                <DialogTitle sx={{ pr: 6 }}>
                    <Skeleton width="60%" />
                </DialogTitle>
                <DialogContent dividers>
                    <Skeleton width="100%" height={240} sx={{ transform: 'none' }} />
                </DialogContent>
            </>
        );
    }

    if (selectedNode.type === PROCESS_EDITOR_APP_NODE_TYPE && selectedNode.data) {
        return (
            <ProcessEditorNodeModalApp key={selectedNode.id} data={selectedNode.data as IProcessEditorAppNodeData} />
        );
    }

    if (selectedNode.type === PROCESS_EDITOR_DATA_NODE_TYPE && selectedNode.data) {
        return (
            <ProcessEditorNodeModalData
                key={selectedNode.id}
                data={selectedNode.data as IProcessEditorDataNodeData}
                tasksById={tasksById}
            />
        );
    }

    return (
        <>
            <DialogTitle sx={{ pr: 6 }}>
                <Typography color="error">Could not load this node</Typography>
            </DialogTitle>
            <DialogContent dividers />
        </>
    );
}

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

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
            <ProcessEditorNodeModalContent selectedNode={selectedNode} tasksById={tasksById} />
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
