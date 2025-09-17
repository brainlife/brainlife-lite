import { useFlowchartStore } from './Flowchart.store';

export const useFocusNode = () => useFlowchartStore((state) => state.focusNode);
export const useSetCenter = () => useFlowchartStore((state) => state.meta.setCenter);
export const useClearStore = () => useFlowchartStore((state) => state.clearStore);
export const useAddOrUpdateStoreTask = () => useFlowchartStore((state) => state.addOrUpdateStoreTask);
export const useCreateGraphFromState = () => useFlowchartStore((state) => state.createGraphFromState);
export const useRemoveStoreTaskByTaskId = () => useFlowchartStore((state) => state.removeStoreTaskByTaskId);
export const useOnEdgesChange = () => useFlowchartStore((state) => state.onEdgesChange);
export const useOnNodesChange = () => useFlowchartStore((state) => state.onNodesChange);
