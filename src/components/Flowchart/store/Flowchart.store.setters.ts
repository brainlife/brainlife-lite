import { useFlowchartStore } from './Flowchart.store';

export const useSetMeta = () => useFlowchartStore((state) => state.setMeta);
export const useSetDatatypes = () => useFlowchartStore((state) => state.setDatatypes);
export const useSetPlayground = () => useFlowchartStore((state) => state.setPlayground);
export const useSetRules = () => useFlowchartStore((state) => state.setRules);
export const useSetFlowchartNodes = () => useFlowchartStore((state) => state.setFlowchartNodes);
export const useSetFlowchartEdges = () => useFlowchartStore((state) => state.setFlowchartEdges);
export const useSetInstancesTasksObj = () => useFlowchartStore((state) => state.setPlaygroundInstanceTasks);
export const useSetProjectDatasets = () => useFlowchartStore((state) => state.setProjectDatasets);
export const useAddOrUpdateStoreRule = () => useFlowchartStore((state) => state.addOrUpdateStoreRule);
