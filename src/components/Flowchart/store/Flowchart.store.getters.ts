import { useFlowchartStore } from './Flowchart.store';

export const useGetPlayground = () => useFlowchartStore((state) => state.playground);
export const useGetInstanceTasksObj = () => useFlowchartStore((state) => state.playgroundInstanceTasks);
export const useGetProjectDatasets = () => useFlowchartStore((state) => state.projectDatasets);
export const useGetFlowchartNodes = () => useFlowchartStore((state) => state.flowchartNodes);
export const useGetFlowchartEdges = () => useFlowchartStore((state) => state.flowchartEdges);
